#!/usr/bin/env python3
"""International benchmark data for the Antarabangsa page: Malaysia, the other ASEAN countries and the UK.

Sources (both free public APIs, no key):
  World Bank WDI  https://api.worldbank.org/v2/...      GDP per person employed (PPP), GDP per capita (PPP),
                                                         unemployment and labour force participation (ILO modelled)
  ILOSTAT         https://rplumber.ilo.org/data/...     output per worker and output per hour (PPP)

Only completed years are kept: ILO also publishes projections for coming years, which are dropped.
Values are not estimated or filled in; a missing year stays missing.

  python3 scripts/intl_fetch.py --out website/data/intl.json            fetch, validate, write
  python3 scripts/intl_fetch.py --out website/data/intl.json --check    fetch and validate, write only if the data changed
Exit code: 0 = PASS (written or unchanged), 2 = WARN (written, needs a look), 1 = FAIL (nothing written).
"""
import argparse, csv, datetime as dt, io, json, os, sys, urllib.request

COUNTRIES = {  # ISO3: (Malay, English)
    'MYS': ('Malaysia', 'Malaysia'), 'SGP': ('Singapura', 'Singapore'), 'BRN': ('Brunei', 'Brunei'), 'THA': ('Thailand', 'Thailand'),
    'IDN': ('Indonesia', 'Indonesia'), 'VNM': ('Vietnam', 'Viet Nam'), 'PHL': ('Filipina', 'Philippines'), 'LAO': ('Laos', 'Lao PDR'),
    'MMR': ('Myanmar', 'Myanmar'), 'KHM': ('Kemboja', 'Cambodia'), 'GBR': ('United Kingdom', 'United Kingdom'),
}
ASEAN = [c for c in COUNTRIES if c != 'GBR']
FIRST_YEAR = 2010
WB = {  # key: (indicator id, Malay label, English label, unit)
    'wb_lp': ('SL.GDP.PCAP.EM.KD', 'KDNK setiap pekerja', 'GDP per person employed', 'USD PPP 2021'),
    'wb_gdppc': ('NY.GDP.PCAP.PP.KD', 'KDNK per kapita', 'GDP per capita', 'USD PPP 2021'),
    'wb_urate': ('SL.UEM.TOTL.ZS', 'Kadar pengangguran', 'Unemployment rate', '%'),
    'wb_prate': ('SL.TLF.CACT.ZS', 'Kadar penyertaan tenaga buruh', 'Labour force participation rate', '%'),
}
ILO = {
    'ilo_lp': ('GDP_211P_NOC_NB_A', 'Output setiap pekerja', 'Output per worker', 'USD PPP 2021'),
    'ilo_lph': ('GDP_2HRW_NOC_NB_A', 'Output setiap jam bekerja', 'Output per hour worked', 'USD PPP 2021'),
}
UA = {'User-Agent': 'SPPE-Intelligence/1.0 (MPC; public statistics)'}


def get(url, tries=3):
    last = None
    for _ in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                return r.read()
        except Exception as e:  # network hiccup: try again
            last = e
    raise RuntimeError(f'could not read {url}: {last}')


def fetch_wb(last_year):
    data, meta = {}, {}
    for key, (ind, *_rest) in WB.items():
        url = f"https://api.worldbank.org/v2/country/{';'.join(COUNTRIES)}/indicator/{ind}?format=json&date={FIRST_YEAR}:{last_year}&per_page=2000"
        page = json.loads(get(url))
        if not isinstance(page, list) or len(page) < 2 or page[1] is None:
            raise RuntimeError(f'World Bank returned no data for {ind}')
        meta[key] = page[0].get('lastupdated', '')
        rows = data.setdefault(key, {})
        for x in page[1]:
            if x.get('value') is None:
                continue
            y = int(x['date'])
            if FIRST_YEAR <= y <= last_year and x['countryiso3code'] in COUNTRIES:
                rows.setdefault(x['countryiso3code'], {})[str(y)] = round(float(x['value']), 2)
    return data, meta


def fetch_ilo(last_year):
    data = {}
    for key, (ind, *_rest) in ILO.items():
        url = f"https://rplumber.ilo.org/data/indicator/?id={ind}&ref_area={'+'.join(COUNTRIES)}&timefrom={FIRST_YEAR}&format=.csv"
        text = get(url).decode('utf-8-sig')
        rows = data.setdefault(key, {})
        for r in csv.DictReader(io.StringIO(text)):
            try:
                y, v = int(r['time']), float(r['obs_value'])
            except (KeyError, ValueError):
                continue
            if y <= last_year and r['ref_area'] in COUNTRIES:  # drop ILO projections for years not yet complete
                rows.setdefault(r['ref_area'], {})[str(y)] = round(v, 2)
        if not rows:
            raise RuntimeError(f'ILOSTAT returned no data for {ind}')
    return data


def validate(pack, last_year):
    """Returns (status, messages). FAIL stops publication; WARN publishes but flags it."""
    fails, warns = [], []
    d = pack['data']
    for key in list(WB) + list(ILO):
        series = d.get(key, {})
        missing = [c for c in COUNTRIES if c not in series]
        if key in ('wb_lp', 'ilo_lp') and missing:
            fails.append(f'{key}: no data for {", ".join(missing)}')
        elif missing:
            warns.append(f'{key}: no data for {", ".join(missing)}')
        for c, ys in series.items():
            vals = sorted((int(y), v) for y, v in ys.items())
            if any(v <= 0 for _, v in vals if not key.endswith('urate')):
                fails.append(f'{key} {c}: zero or negative value')
            for (y0, v0), (y1, v1) in zip(vals, vals[1:]):
                if y1 == y0 + 1 and v0 and not key.endswith(('urate', 'prate')) and abs(v1 / v0 - 1) > 0.35:
                    warns.append(f'{key} {c}: {y0}→{y1} changed {100 * (v1 / v0 - 1):+.0f}%')
    my = d.get('wb_lp', {}).get('MYS', {})
    if not my or max(int(y) for y in my) < last_year - 2:
        fails.append('wb_lp: Malaysia has no recent year')
    # the two sources measure the same thing; a big gap means one of them changed method or units
    for c in COUNTRIES:
        a, b = d.get('wb_lp', {}).get(c, {}), d.get('ilo_lp', {}).get(c, {})
        common = sorted(set(a) & set(b))
        if common:
            y = common[-1]
            if abs(a[y] / b[y] - 1) > 0.15:
                warns.append(f'{c} {y}: World Bank {a[y]:,.0f} and ILO {b[y]:,.0f} differ by more than 15%')
    return ('FAIL' if fails else 'WARN' if warns else 'PASS'), fails + warns


def build(now=None):
    now = now or dt.datetime.now(dt.timezone.utc)
    last_year = now.year - 1  # only completed years
    wb, wb_meta = fetch_wb(last_year)
    ilo = fetch_ilo(last_year)
    inds = {k: {'bm': v[1], 'en': v[2], 'unit': v[3], 'source': 'World Bank WDI', 'code': v[0]} for k, v in WB.items()}
    inds.update({k: {'bm': v[1], 'en': v[2], 'unit': v[3], 'source': 'ILOSTAT', 'code': v[0]} for k, v in ILO.items()})
    return {
        'schema': 1,
        'fetchedAt': now.strftime('%Y-%m-%dT%H:%M:%SZ'),
        'lastYear': last_year,
        'sources': {
            'wb': {'name': 'World Bank, World Development Indicators', 'url': 'https://data.worldbank.org/', 'lastUpdated': max(wb_meta.values())},
            'ilo': {'name': 'ILOSTAT, International Labour Organization', 'url': 'https://ilostat.ilo.org/', 'note': 'ILO modelled estimates; projections for years not yet complete are left out'},
        },
        'countries': {c: {'bm': n[0], 'en': n[1], 'asean': c in ASEAN} for c, n in COUNTRIES.items()},
        'indicators': inds,
        'data': {**wb, **ilo},
    }


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='website/data/intl.json')
    ap.add_argument('--check', action='store_true', help='write only if the data changed')
    a = ap.parse_args()
    try:
        pack = build()
    except Exception as e:
        print(f'FAIL fetch: {e}')
        return 1
    status, msgs = validate(pack, pack['lastYear'])
    for m in msgs:
        print(('FAIL ' if status == 'FAIL' and m in msgs[:1] else '- ') + m)
    print(f'validation: {status}')
    if status == 'FAIL':
        return 1
    old = None
    if os.path.exists(a.out):
        try:
            old = json.load(open(a.out))
        except ValueError:
            old = None
    changed = not old or old.get('data') != pack['data']
    print('data changed' if changed else 'data unchanged')
    if changed or not a.check:
        if old and not changed:
            pack['fetchedAt'] = old.get('fetchedAt', pack['fetchedAt'])
        os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
        with open(a.out, 'w') as f:
            json.dump(pack, f, ensure_ascii=False, separators=(',', ':'))
        print(f'wrote {a.out}')
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write(f'changed={str(changed).lower()}\nstatus={status}\n')
    return 2 if status == 'WARN' else 0


if __name__ == '__main__':
    sys.exit(main())
