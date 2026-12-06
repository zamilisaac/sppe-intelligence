#!/usr/bin/env python3
"""Checks for scripts/intl_fetch.py validation rules (no network): python3 scripts/test_intl.py -v"""
import copy, os, sys, unittest
sys.path.insert(0, os.path.dirname(__file__))
import intl_fetch as F


def pack():
    data = {}
    for key in list(F.WB) + list(F.ILO):
        base = 5.0 if key.endswith('urate') else 65.0 if key.endswith('prate') else 30.0 if key == 'ilo_lph' else 50000.0
        data[key] = {c: {str(y): round(base * (1 + 0.02 * (y - 2020)), 2) for y in range(2015, 2026)} for c in F.COUNTRIES}
    return {'data': data, 'lastYear': 2025}


class Validation(unittest.TestCase):
    def test_clean_data_passes(self):
        self.assertEqual(F.validate(pack(), 2025)[0], 'PASS')

    def test_missing_country_in_main_indicator_fails(self):
        p = pack(); del p['data']['wb_lp']['MYS']
        self.assertEqual(F.validate(p, 2025)[0], 'FAIL')

    def test_missing_country_in_other_indicator_warns(self):
        p = pack(); del p['data']['wb_prate']['LAO']
        self.assertEqual(F.validate(p, 2025)[0], 'WARN')

    def test_negative_value_fails(self):
        p = pack(); p['data']['ilo_lp']['THA']['2024'] = -1
        self.assertEqual(F.validate(p, 2025)[0], 'FAIL')

    def test_big_jump_warns(self):
        p = pack(); p['data']['wb_lp']['VNM']['2025'] = p['data']['wb_lp']['VNM']['2024'] * 2
        st, msgs = F.validate(p, 2025)
        self.assertEqual(st, 'WARN'); self.assertTrue(any('VNM' in m for m in msgs))

    def test_sources_disagreeing_warns(self):
        p = pack(); p['data']['ilo_lp']['SGP']['2025'] = p['data']['wb_lp']['SGP']['2025'] * 1.5
        self.assertEqual(F.validate(p, 2025)[0], 'WARN')

    def test_stale_malaysia_fails(self):
        p = pack(); p['data']['wb_lp']['MYS'] = {str(y): 50000.0 for y in range(2015, 2021)}
        self.assertEqual(F.validate(p, 2025)[0], 'FAIL')

    def test_saved_file_has_no_future_years(self):
        path = os.path.join(os.path.dirname(__file__), '..', 'website', 'data', 'intl.json')
        if not os.path.exists(path):
            self.skipTest('no data file yet')
        import json
        d = json.load(open(path))
        years = [int(y) for s in d['data'].values() for ys in s.values() for y in ys]
        self.assertLessEqual(max(years), d['lastYear'])
        self.assertEqual(len(d['countries']), 11)


if __name__ == '__main__':
    unittest.main()
