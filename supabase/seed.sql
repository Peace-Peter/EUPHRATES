-- Your first course. Run after schema.sql. Change the price in Admin > Courses > Settings.
insert into public.courses (slug,title,subtitle,description,outcomes,for_who,requirements,level,audience,cover_title,cover_tag,price_kobo,published,position) values (
'sap-asset-accounting-public-cloud', 'SAP S/4HANA Cloud Public Edition: Asset Accounting', 'Manage fixed assets end to end, from master data to year-end closing', 'A practical, step-by-step course on Asset Accounting in SAP S/4HANA Cloud Public Edition. You will work through the full asset lifecycle the way it runs in a live system: creating and maintaining asset master records, posting acquisitions, retirements and value corrections, and running month-end and year-end closing.
Each lesson follows a real test procedure, so you see exactly which app to open, what to enter and how to check the result.', 'Create, change, block and delete asset master records
Post asset acquisitions with and without integrated Accounts Payable
Post credit memos in and after the year of invoice
Retire assets through sale to a customer or scrapping
Post transfers, post-capitalisation, write-ups, manual depreciation and revaluations
Run and manage the periodic depreciation run
Use asset balances, transactions, depreciation lists and the asset history sheet
Complete and, when needed, undo year-end closing in Asset Accounting', 'Fixed asset accountants and finance officers
Finance super users supporting Asset Accounting after go-live
Consultants and graduates learning S/4HANA Cloud Public Edition finance', 'Basic accounting knowledge (capitalisation, depreciation, disposals)
Familiarity with SAP Fiori navigation helps but isn’t required', 'Intermediate', 'Business and super users', 'Asset Accounting', 'S/4HANA Public Cloud', 2500000, true, 1)
on conflict (slug) do nothing;

insert into public.lessons (course_id, position, section, title, content, is_preview)
select c.id, v.pos, v.section, v.title, v.content, v.preview from public.courses c join (values
  (1, 'Master Data', 'Create Asset Master', 'Create a fixed asset record: asset class, company code, description, cost centre and the depreciation areas with their useful life.', true),
  (2, 'Master Data', 'Change Asset', 'Update an existing asset''s general, time-dependent and valuation data.', false),
  (3, 'Master Data', 'Display Asset', 'View an asset''s master data, values and the transactions posted to it.', false),
  (4, 'Master Data', 'Block Assets', 'Block an asset so no further acquisitions can be posted to it.', false),
  (5, 'Master Data', 'Delete Asset', 'Delete an asset that has no postings, or mark one for deletion.', false),
  (6, 'Master Data', 'Create Asset Subnumber', 'Create subnumbers to track later additions or components under a main asset.', false),
  (7, 'Master Data', 'Change Documents for Asset Master Record', 'See who changed which field on an asset record, and when.', false),
  (8, 'Master Data', 'Asset Values', 'Review planned and posted values by depreciation area and fiscal year.', false),
  (9, 'Master Data', 'Maintain Number of Units for Unit of Production Depreciation', 'Enter the units produced each period so unit-of-production depreciation calculates correctly.', false),
  (10, 'Acquisition', 'Post Acquisition (Integrated AP) Without Purchase Order', 'Post a supplier invoice straight to an asset, creating the payable and capitalising the asset in one step.', false),
  (11, 'Acquisition', 'Post Asset Acquisition', 'Capitalise an asset against a clearing account when the invoice is handled separately.', false),
  (12, 'Acquisition', 'Post Credit Memo in Year of Invoice', 'Reduce an asset''s acquisition value when a credit memo arrives in the same fiscal year as the invoice.', false),
  (13, 'Acquisition', 'Post Credit Memo After Year of Invoice', 'Handle a credit memo for an acquisition from a prior year, and check the effect on depreciation.', false),
  (14, 'Acquisition', 'Post Quantity Adjustment', 'Adjust the quantity on an asset that is managed by quantity.', false),
  (15, 'Retirement', 'Post Retirement (Integrated AR) with Customer', 'Sell an asset to a customer, posting the receivable, revenue and retirement together.', false),
  (16, 'Retirement', 'Post Retirement with Revenue', 'Retire a sold asset and post the revenue against a clearing account.', false),
  (17, 'Retirement', 'Post Retirement Without Revenue', 'Scrap an asset and post the loss on retirement.', false),
  (18, 'Valuation (Transfer and Manual Value Correction)', 'Reverse Journal Entry (Asset Accounting-Specific)', 'Reverse an incorrect asset posting and confirm the asset values are restored.', false),
  (19, 'Valuation (Transfer and Manual Value Correction)', 'Post Asset Transfer Within Company Code', 'Move values from one asset to another in the same company code.', false),
  (20, 'Valuation (Transfer and Manual Value Correction)', 'Post Post-Capitalization', 'Capitalise costs from a prior year that were missed, including the catch-up depreciation.', false),
  (21, 'Valuation (Transfer and Manual Value Correction)', 'Post Write-Up', 'Increase an asset''s book value by writing back depreciation posted earlier.', false),
  (22, 'Valuation (Transfer and Manual Value Correction)', 'Post Depreciation Manually: Unplanned and Planned', 'Post unplanned depreciation, for example for an impairment, or post planned depreciation manually.', false),
  (23, 'Valuation (Transfer and Manual Value Correction)', 'Post Asset Revaluation', 'Post a revaluation to adjust an asset''s values in a depreciation area.', false),
  (24, 'Valuation (Transfer and Manual Value Correction)', 'Depreciation Forecast', 'Project future depreciation for planning and budgeting.', false),
  (25, 'Month-End Closing', 'Recalculating Values', 'Recalculate planned depreciation after changes such as a new useful life or depreciation key.', false),
  (26, 'Month-End Closing', 'Manage Depreciation Run', 'Schedule, test and post the periodic depreciation run, and fix the errors that stop it.', false),
  (27, 'Month-End Closing', 'Asset Balances', 'Report asset balances by asset class, company code and depreciation area.', false),
  (28, 'Month-End Closing', 'Asset Transactions', 'List the transactions posted to assets in a period.', false),
  (29, 'Month-End Closing', 'Depreciation Lists', 'Review posted and planned depreciation for the period.', false),
  (30, 'Month-End Closing', 'Asset Values', 'Check asset values before you close the period.', false),
  (31, 'Year-End Closing', 'Asset History Sheet', 'Produce the asset history sheet that supports the financial statements.', false),
  (32, 'Year-End Closing', 'Depreciation Lists', 'Review depreciation for the full year before closing.', false),
  (33, 'Year-End Closing', 'Year-End Closing', 'Close the fiscal year in Asset Accounting once all depreciation has posted.', false),
  (34, 'Year-End Closing', 'Year-End Closing Asset Accounting (Cross-Company Code and Ledgers)', 'Close the fiscal year for several company codes and ledgers in one run.', false),
  (35, 'Year-End Closing', 'Undo Year-End Closing', 'Reopen a closed fiscal year to post corrections, then close it again.', false)
) as v(pos, section, title, content, preview) on true
where c.slug = 'sap-asset-accounting-public-cloud' and not exists (select 1 from public.lessons l where l.course_id = c.id);
