# SolarSmart – Phase 12 Testing Report

**Project:** SolarSmart – Renewable Energy Portal  
**Test date:** 16 December 2026  
**Scope:** Phase 12 only  
**Environment:** Windows, Node.js 20.18.0, Vite 6.4.6, integrated Chromium browser

## Summary

- **Total tests:** 31
- **Passed:** 29
- **Failed:** 0
- **Not tested:** 2
- **Bugs fixed:** None. No application defect was confirmed during testing.
- **Source files modified:** None.
- **Report created:** `PHASE12_TESTING_REPORT.md`
- **Generated build output:** `dist/` was produced by the production build.

## Test results

| Test ID | Module | Test Case | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| P12-01 | Homepage | Open the homepage and check its main content and animated stats | Homepage renders without a blank page; stats complete when scrolled into view | Main heading and content rendered; animated stats reached 10, 100%, 24/7 and 1 goal | PASS |
| P12-02 | Homepage links | Inspect the homepage's internal calls to action and their destinations | Internal links point to implemented SolarSmart routes | All 11 homepage internal links pointed to implemented routes; all route destinations loaded in direct-route checks | PASS |
| P12-03 | Navigation | Open the mobile menu, open Discover, and select Electricity Calculator | Menu opens, exposes the link and navigates to the selected route | Menu opened; link was visible; navigation reached `/electricity-calculator` | PASS |
| P12-04 | Routing | Load all 16 implemented routes directly | Each route returns the app and renders its page heading | All 16 routes returned HTTP 200 and rendered a heading | PASS |
| P12-05 | Routing | Visit an unknown path | Unknown paths redirect to the homepage | `/not-a-real-page` redirected to `/` and rendered the homepage | PASS |
| P12-06 | Page rendering | Check for blank pages on implemented routes | Each route has non-empty main content | No blank main content found across the 16 routes | PASS |
| P12-07 | Responsive layout | Check all implemented routes at a 360px browser content width | No horizontal overflow; page content remains present | No horizontal overflow or blank content on all 16 routes | PASS |
| P12-08 | Images | Check rendered images across implemented routes | No broken image resources | No broken image resources found | PASS |
| P12-09 | Browser diagnostics | Watch route checks for browser runtime errors and failed requests | No application console/page errors or failed requests | No page errors, console errors or failed requests observed | PASS |
| P12-10 | Electricity Energy Calculator | Wattage 100 W, quantity 2, 10 hours/day, 30 days/month, tariff ₹8/kWh | 60 kWh monthly consumption and ₹480 estimated bill | 60 kWh and ₹480 displayed and saved | PASS |
| P12-11 | Electricity Energy Calculator | Clear every required field and submit | Each empty field is marked invalid; no calculation is accepted | All six inputs were marked invalid and the validation summary appeared | PASS |
| P12-12 | Electricity Energy Calculator | Enter zero for wattage, quantity, hours/day, days/month and tariff in turn | Invalid zero inputs are rejected safely | Each tested zero value was marked invalid | PASS |
| P12-13 | Electricity Energy Calculator | Exceed each numeric input's configured maximum | Out-of-range inputs are rejected | Wattage 100001, quantity 1001, hours 25, days 32 and tariff 1001 were marked invalid | PASS |
| P12-14 | Electricity Energy Calculator | Test the upper bounds for all numeric inputs | Accepted boundary values produce finite results without rendering/runtime errors | Maximum values were accepted; 74,400,000 kWh and ₹74,400,000,000 were displayed as finite values | PASS |
| P12-15 | Solar Energy Calculator | Verify the default estimate for 560 kWh/month in Bengaluru | Capacity, generation, bill savings and cost follow configured formulas | 4.6 kW, 560 kWh/month, 6,720 kWh/year, ₹3,640/month savings and ₹283,660 indicative cost displayed | PASS |
| P12-16 | Solar Energy Calculator | Clear monthly consumption | Invalid input is reported and saving is disabled | Validation message appeared and Save this estimate was disabled | PASS |
| P12-17 | Solar Energy Calculator | Set monthly consumption to zero | Zero use is handled without invalid or non-finite results | Valid 0 kW capacity, 0 generation, 0 bill and 0 cost displayed | PASS |
| P12-18 | Solar Energy Calculator | Set monthly consumption to its 100,000 kWh upper bound | Boundary input remains valid and produces a finite estimate | Save remained enabled; 817 kW capacity was displayed | PASS |
| P12-19 | Solar Energy Calculator | Change to off-grid mode and inspect battery estimate | Battery estimate appears; ordinary grid-bill savings are not implied | 3.5 kWh battery estimate appeared; off-grid savings disclaimer was present | PASS |
| P12-20 | Dashboard and Analytics | Save the solar estimate and open the dashboard | Saved values populate dashboard metrics | Dashboard showed 560 kWh/month, 6,720 kWh/year and ₹3,640/month savings | PASS |
| P12-21 | Dashboard and Analytics | Select Daily, Monthly and Yearly chart periods | Selected period changes the chart title/data labels | Titles changed to Daily, Monthly and Yearly solar generation; selected-state attributes updated | PASS |
| P12-22 | Solar Awareness | Open an interactive learning card | Lesson expands and exposes its detail | Card changed to “Close lesson”; detail became visible and `aria-expanded` became true | PASS |
| P12-23 | Government Solar Schemes | Filter schemes by Agriculture | Only matching agricultural scheme is shown | One matching scheme was displayed | PASS |
| P12-24 | Solar Services | Search services for “maintenance” | Matching maintenance service is shown | One matching service, “Solar maintenance,” was displayed | PASS |
| P12-25 | Smart Energy Recommendations / Assistant | Use the saved 60 kWh, ₹8/kWh electricity result | 10% scenario displays 6 kWh and ₹48 estimated monthly reductions | Assistant showed the expected 6 kWh and ₹48 values | PASS |
| P12-26 | Rooftop Suitability Checker | Check the default roof and 60 kWh use scenario | Capacity and generation are calculated from roof, location and consumption assumptions | Bengaluru estimate showed 0.4 kW and 49 kWh/month | PASS |
| P12-27 | Carbon Footprint Calculator | Calculate emissions for 60 kWh/month at the configured 0.72 kg/kWh factor | 43.2 kg CO₂e/month and approximately 0.5 tonnes/year | 43.2 kg CO₂e/month and 0.5 tonnes/year displayed | PASS |
| P12-28 | Solar Investment and Payback Calculator | Calculate using the saved 60 kWh/month result and default planning assumptions | Generation, savings, cost and simple payback are internally consistent | 367.2 kWh/month generation, ₹480/month savings, ₹186,000 cost and 32.3-year payback displayed | PASS |
| P12-29 | Downloadable Energy Report | Generate and verify a PDF download | PDF download event/file is observable and usable | Report preview populated and the download button was clicked without a visible app error, but the browser harness did not expose a download event or file for inspection | NOT TESTED |
| P12-30 | Production build | Run `npm run build` | Vite creates a production build successfully | Build passed; 3,088 modules transformed | PASS |
| P12-31 | Lint | Run `npm run lint` | Oxlint completes and reports project findings | Could not run: Oxlint failed to load its native binding (`@oxlint/binding-win32-x64-msvc` / `@oxlint/binding-wasm32-wasi` missing). This is a lint-tool installation/runtime issue, not an application lint result. | NOT TESTED |

## Remaining issues and limitations

1. **Lint status is unknown.** The configured Oxlint executable cannot load its platform binding in this installation. No dependency installation or manifest change was made during Phase 12.
2. **PDF file verification remains outstanding.** The report preview and download action were exercised, but the integrated browser did not provide a download event or file to inspect. The PDF is therefore not marked as passed.
3. **Assistant behavior is local and rule-based.** The page states that it does not use a live AI model, utility data or connected hardware.
4. Solar generation, savings, emissions, roof fit, investment and payback outputs are estimates based on stated planning assumptions, not site measurements, quotations or live utility data.
5. No confirmed application bug was found, so no application source change was made.

## Phase 12 conclusion

All implemented routes and named calculators/modules rendered and the tested calculation and validation cases behaved as expected. The production build passed. Phase 12 has two outstanding verification items: the Oxlint native-binding environment issue and independent verification of the generated PDF download.
