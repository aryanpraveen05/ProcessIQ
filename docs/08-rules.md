# Business rules and reconciliation

## Reference intake case

Build Start → Review (Task) → End. Leave Start and End as structural boundaries. Set Review to Manual in Ops. Review takes 30 minutes, waits 90 minutes and costs $40/hour. Change only the proposed Review to 15 minutes and 30 minutes waiting.

| Measure | Independent calculation |
|---|---|
| Processing and waiting | 30 to 15 minutes (−50%). 90 to 30 (−66.67%). |
| Single-path cycle | 30 + 90 = 120 to 15 + 30 = 45 minutes (−62.5%) |
| Labor | Minutes × hourly rate / 60 gives $20 to $10. Waiting is unpaid. |
| Annual volume | 1,000 transactions. Labor falls from $20,000 to $10,000. Manual hours recovered = 15 × 1,000 / 60 = 250. |
| Realization | 60% of $10,000 = $6,000. Other benefits $0. Recurring cost $1,000. Annual net $5,000. |
| Investment | $5,000 upfront. Net × year less upfront gives −$5,000, $0, $5,000 and $10,000 for years 0–3. |
| Return | Cumulative impact / upfront × 100 gives 0% year one and 200% year three. Upfront / positive annual net × 12 gives 12 months. |

## Interpretation

Count each activity once. Manual share uses classified activities. Compare known departments on directed connections. Default review limits are inclusive at 60 waiting minutes, 30 processing minutes and $25 labor. Manual tasks and department changes are additional review signals. Change is proposed minus current, divided by current for a percentage. Zero baseline suppresses the percentage.

A blank is unknown. Combined map totals include alternatives. Single execution figures require a continuous unbranched route. Financial projections weight exclusive branches totaling 100% per split. Loops and disconnected maps block estimates. Cost increases count fully. Zero investment makes ROI undefined. Nonpositive annual net has no payback. No discounting or ramp-up. Dashboard sums one chosen valid forecast per active project and uses the demo only if no real forecast qualifies.

## Illustrative invoice check

Both maps use 90% payment and 10% correction. Current cost per invoice is 12 × 32 / 60 + 5 × 60 / 60 + 0.1 × 8 × 32 / 60. Automated matching removes the first term. Multiply unrounded amounts by 12,000 for $141,920 and $65,120. Annual net = $76,800 × 75% + $3,000 − $9,000 = $51,600. Three years less $45,000 yields $109,800 or 244%. Cumulative impact at years 0–3 is −$45,000, $6,600, $58,200 and $109,800. Year one ROI is 14.67%. Payback is 10.47 months. Mapped waiting falls from 690 to 215 minutes across branches. This is not elapsed time for an individual invoice.

## Structural markers

Start and End without a mode, positive processing time or positive rate are boundaries. Their labor and processing are zero and a recorded wait is retained. They count as mapped activities but are excluded from manual and automated counts. A mode with explicit zero processing and zero cost still counts as a boundary. A positive processing time or rate triggers normal work requirements. Existing populated activities retain their values.

### Report reconciliation

The invoice example has six mapped nodes and four work activities. The two zero-minute, zero-rate Start and End boundaries are excluded from both work categories even when an older demo labeled them automated. Current work comprises three manual and one automated activity. Proposed work comprises two manual and two automated activities. Positive processing time on an endpoint still counts as work.

Modeled annual costs fall from $141,920 to $74,120 including recurring expenses, a theoretical $67,800 reduction. The projected net uses $57,600 realizable labor savings plus $3,000 other benefits less $9,000 recurring costs, giving $51,600 annually.
