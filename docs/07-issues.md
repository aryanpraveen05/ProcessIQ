# Defect and issue log

| ID | Priority | Observation and impact | Disposition and evidence |
|---|---|---|---|
| D1 | High | Saving a stale dashboard list could drop a newer project | Fixed. Read the current index before saving and listen for storage updates. Older dashboard regression passed. |
| D2 | Medium | Restore was only available after deleting the demo | Fixed. Dedicated confirmation clears only demo details. Restore, cancellation and isolation checks passed. |
| D3 | Medium | Save failure could be hidden behind the project dialog | Fixed. Alert now appears inside the dialog. Blocked storage test verified data retention. Visual quota failure still needs independent review. |
| D4 | Low | Static preview logged a missing resource | Fixed. Added an embedded app icon. Chrome rerun reported no errors. |
| D5 | Low | Narrowing a desktop window could leave the sidebar covering content | Fixed. Sidebar responds to breakpoint changes. Dashboard width checked at 390 px. |

Further refinements include clearer demo wording, keyboard focus outlines, a guide and avoiding repeated forecast calculations during search. See [remaining risks](10-readiness.md).
