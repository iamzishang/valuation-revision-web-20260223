const appData = {
  topics: [
    {
      id: 'basics',
      title: 'Valuation Basics (TVM)',
      weight: 'High',
      summary: 'Every valuation question is about the same operation: put cash flows from different dates onto the same valuation date.',
      mustKnow: [
        'PV/FV conversion and discounting/compounding direction',
        'Multi-period discounted cash flow (NPV logic)',
        'Annuity formulas (in advance vs in arrears)',
        'Perpetuity and growth perpetuity'
      ],
      formulas: [
        'FV = PV * (1+r)^t',
        'PV = FV / (1+r)^t',
        'PV = Σ[CF_t / (1+r)^t]',
        'Annuity (in arrears): PV = CF * (1 - (1+r)^(-N)) / r',
        'Annuity (in advance): PV = PV_in_arrears * (1+r)',
        'Perpetuity: PV = CF / r',
        'Growth perpetuity: PV = CF1 / (r-g)'
      ],
      pitfalls: [
        'Not matching cash-flow frequency with discount-rate frequency',
        'Mixing in advance and in arrears assumptions',
        'Using nominal rates directly where effective periodic rates are needed'
      ]
    },
    {
      id: 'direct_comp',
      title: 'Direct Comparison',
      weight: 'High',
      summary: 'Extract a unit benchmark from comparables first, then map it to the subject after adjustment.',
      mustKnow: [
        'Two-step workflow: de-valuation then valuation',
        'Measurement consistency (GFA/NFA/SA/ITZA)',
        'Adjustment matrix and reconciliation logic',
        'Admissibility vs weight of evidence'
      ],
      formulas: [
        'Unit sale price = total price / area',
        'Unit rent = contract rent / area',
        'Yield = annual rent / capital value',
        'Value = adopted unit benchmark * subject area'
      ],
      pitfalls: [
        'Comparing gross totals instead of unit benchmarks',
        'Mixing area bases across comps',
        'No explicit rationale behind adjustments'
      ]
    },
    {
      id: 'income_tr',
      title: 'Income Approach (Direct Cap + T&R)',
      weight: 'High',
      summary: 'Core valuation relationship is income to yield; T&R handles mismatch between passing rent and market rent.',
      mustKnow: [
        'Passing rent vs market rent; initial vs reversionary yield',
        'When to use direct cap vs term & reversion',
        'Equivalent yield interpretation',
        'Payment timing assumptions and YP impact'
      ],
      formulas: [
        'Capital Value = NOI / ARY',
        'T&R: Value = Term Interest + Reversionary Interest',
        'YP(perpetuity) = 1 / Yield'
      ],
      pitfalls: [
        'Treating reversionary rent as a forecast instead of valuation-date MR',
        'Misaligning term years and discount period',
        'Forgetting to state payment in advance/in arrears'
      ]
    },
    {
      id: 'dcf',
      title: 'DCF (Explicit Cash Flow)',
      weight: 'High',
      summary: 'Forecast period-by-period net cash flow, include exit/terminal value, then discount at required return.',
      mustKnow: [
        'Discount rate is not the same as yield/cap rate',
        'Entry/exit valuation logic and terminal value placement',
        'NPV and IRR interpretation consistency',
        'Lease events (review, vacancy, rent-free, capex) in model'
      ],
      formulas: [
        'NPV = Σ[NCF_t / (1+r)^t]',
        'TV = CF_(n+1) / (r-g)',
        'IRR: discount rate that makes NPV = 0'
      ],
      pitfalls: [
        'Computing terminal value at end period but forgetting final discount to valuation date',
        'Using cap rate as discount rate directly',
        'Writing inconsistent conclusions between NPV and IRR'
      ]
    },
    {
      id: 'residual',
      title: 'Residual Method',
      weight: 'High',
      summary: 'Back-solve land value from GDV after deducting costs, finance, and developer profit.',
      mustKnow: [
        'GDV definition and valuation-date pricing basis',
        'Construction, professional, marketing, finance, and profit assumptions',
        'Land acquisition costs and interest treatment',
        'Accommodation Value (AV) interpretation'
      ],
      formulas: [
        'Residual land value = GDV - development costs - developer profit',
        'AV = Land Value / GFA',
        'Profit basis must be clearly stated (on cost or on value)'
      ],
      pitfalls: [
        'Treating GDV as future sale forecast instead of current market value basis',
        'Wrong interest base and period',
        'Unclear profit-rate basis'
      ]
    },
    {
      id: 'profits_cost',
      title: 'Profits Method + Cost Method',
      weight: 'Medium',
      summary: 'Profits method is business-linked valuation; cost method/DRC is replacement-cost-based and often last resort.',
      mustKnow: [
        'When profits method is appropriate',
        'Capitalized earnings vs dual capitalization',
        'DRC definition and limitations',
        'Cost method as method of last resort'
      ],
      formulas: [
        'Property value (dual cap) = notional rent / property yield',
        'Property value (earnings cap) = adjusted EBITDA / required return',
        'DRC = replacement cost - depreciation/obsolescence'
      ],
      pitfalls: [
        'Including operator-specific items in maintainable earnings',
        'Assuming required return equals property yield',
        'Presenting DRC as direct market value without caveat'
      ]
    },
    {
      id: 'index_esg',
      title: 'Property Indexing + ESG',
      weight: 'Medium',
      summary: 'Index methods track value movement; ESG factors transmit through value, risk, and cash flow assumptions.',
      mustKnow: [
        'Hedonic, repeat-sales, and valuation-based indices',
        'Chain-linking when sample composition changes',
        'ESG value drivers, risk drivers, and cash-flow drivers',
        'ESG disclosure in valuation process and reporting'
      ],
      formulas: [
        'Chain index: Index_t = Index_(t-1) * (1 + Δ%)',
        'Weighted average = Σ(w_i*x_i) / Σ(w_i)'
      ],
      pitfalls: [
        'Ignoring sample changes without chain-linking',
        'Treating ESG as narrative only, not model inputs',
        'Not translating ESG to rent, vacancy, opex, financing, and risk'
      ]
    },
    {
      id: 'hkis',
      title: 'HKIS Standards (Reporting & Compliance)',
      weight: 'High',
      summary: 'Exam focus is definition precision, engagement/reporting requirements, and valuation basis boundaries.',
      mustKnow: [
        'Market Value definition elements',
        'Minimum contents of engagement letter',
        'Minimum contents of valuation report (VS6)',
        'Special assumptions and non-market value wording'
      ],
      formulas: [
        'No core numerical formula; emphasis is on definition and disclosure requirements'
      ],
      pitfalls: [
        'Missing purpose/basis/date/assumptions/scope',
        'Calling Investment Value a Market Value',
        'Unclear limits, assumptions, and evidence basis'
      ]
    }
  ],

  questions: [
    {
      id: 'Q001',
      topic: 'basics',
      type: 'single',
      level: 'easy',
      stem: 'Which statement best captures the time value of money?',
      options: [
        'Money has the same value regardless of time',
        'Money value depends on time and required return for risk',
        'Discounting is unnecessary if inflation is stable',
        'Only total nominal cash amount matters'
      ],
      answer: 1,
      explanation: 'TVM requires cash flows at different dates to be translated to a common date using an appropriate rate.'
    },
    {
      id: 'Q002',
      topic: 'basics',
      type: 'numeric',
      level: 'medium',
      stem: 'At 5% discount rate, what is the 10-year YP (in arrears) for an annual cash flow of 1?',
      answer: 7.722,
      tolerance: 0.02,
      explanation: 'YP = (1 - (1+r)^(-n)) / r with r=5%, n=10.'
    },
    {
      id: 'Q003',
      topic: 'basics',
      type: 'single',
      level: 'easy',
      stem: 'What is the relationship between annuity in advance PV and annuity in arrears PV?',
      options: [
        'PV_advance = PV_arrears / (1+r)',
        'PV_advance = PV_arrears * (1+r)',
        'They are always equal',
        'No fixed relation'
      ],
      answer: 1,
      explanation: 'Cash flows in advance occur one period earlier, so PV is multiplied by (1+r).'
    },
    {
      id: 'Q004',
      topic: 'basics',
      type: 'numeric',
      level: 'medium',
      stem: 'If monthly NOI=45,000, monthly discount rate=1%, and monthly growth=0.25%, what is the growth perpetuity value?',
      answer: 6000000,
      tolerance: 5000,
      explanation: 'PV = CF/(r-g) = 45,000/(0.01-0.0025) = 6,000,000.'
    },
    {
      id: 'Q005',
      topic: 'basics',
      type: 'single',
      level: 'medium',
      stem: 'Under constant-growth income capitalization, cap rate is:',
      options: ['discount rate + growth', 'discount rate - growth', 'growth - discount rate', 'unrelated'],
      answer: 1,
      explanation: 'In the Gordon setup, cap rate = r - g.'
    },
    {
      id: 'Q006',
      topic: 'basics',
      type: 'single',
      level: 'easy',
      stem: 'In a monthly-payment valuation, what is mandatory?',
      options: [
        'Discount with annual rate directly',
        'Ignore frequency and just sum payments',
        'Match discount-rate frequency to cash-flow frequency',
        'Convert all cash flows into yearly totals first'
      ],
      answer: 2,
      explanation: 'Frequency mismatch is a common source of systematic valuation error.'
    },

    {
      id: 'Q007',
      topic: 'direct_comp',
      type: 'single',
      level: 'easy',
      stem: 'In direct comparison, which metric should generally NOT be compared directly?',
      options: ['Unit price', 'Unit rent', 'Total price/rent', 'Yield'],
      answer: 2,
      explanation: 'Total values are not comparable without normalization.'
    },
    {
      id: 'Q008',
      topic: 'direct_comp',
      type: 'numeric',
      level: 'easy',
      stem: 'Comparable transaction price is 13,500,000 and area is 350 sqm. Unit sale price is approximately?',
      answer: 38571.43,
      tolerance: 5,
      explanation: '13,500,000 / 350 = 38,571.43 per sqm.'
    },
    {
      id: 'Q009',
      topic: 'direct_comp',
      type: 'numeric',
      level: 'medium',
      stem: 'If monthly rent is 56,000 and capital value is 13,500,000, annualized initial yield is approximately (decimal)?',
      answer: 0.04978,
      tolerance: 0.0003,
      explanation: 'Yield = (56,000*12)/13,500,000 ≈ 4.978%.'
    },
    {
      id: 'Q010',
      topic: 'direct_comp',
      type: 'single',
      level: 'medium',
      stem: 'Best comparable evidence typically has which characteristic?',
      options: [
        'Largest number of transactions only',
        'Least required adjustment to subject',
        'Old but very famous transaction',
        'Only same building age'
      ],
      answer: 1,
      explanation: 'Higher comparability and fewer adjustments improve reliability.'
    },
    {
      id: 'Q011',
      topic: 'direct_comp',
      type: 'numeric',
      level: 'easy',
      stem: 'In the South Horizons case, adopted Saleable unit rate (HKD/ft²) is:',
      answer: 14100,
      tolerance: 10,
      explanation: 'The reconciled adopted unit rate is 14,100 per ft² (saleable basis).'
    },
    {
      id: 'Q012',
      topic: 'direct_comp',
      type: 'numeric',
      level: 'easy',
      stem: 'In the same South Horizons case, market value (HKD) is approximately:',
      answer: 10998000,
      tolerance: 3000,
      explanation: '14,100 * 780 = 10,998,000 (rounded to 11,000,000).'
    },

    {
      id: 'Q013',
      topic: 'income_tr',
      type: 'single',
      level: 'easy',
      stem: 'Which structure is correct for Term & Reversion valuation?',
      options: [
        'Value = Market Rent / ARY only',
        'Value = Term Interest + Reversionary Interest',
        'Value = GDV - Cost',
        'Value = EBITDA / multiple'
      ],
      answer: 1,
      explanation: 'T&R decomposes value into contracted term plus reversion to market rent.'
    },
    {
      id: 'Q014',
      topic: 'income_tr',
      type: 'numeric',
      level: 'medium',
      stem: 'Factory example: term rent 2,500,000 p.a., 3 years, term yield 6%, in advance. Term interest is about:',
      answer: 7083482,
      tolerance: 3000,
      explanation: 'Term interest = rent * YP(3y@6% in advance) ≈ 7.083m.'
    },
    {
      id: 'Q015',
      topic: 'income_tr',
      type: 'numeric',
      level: 'medium',
      stem: 'Same example: MR=3,000,000, reversionary yield=7%, discounted 3 years. Reversionary interest is about:',
      answer: 34984194,
      tolerance: 5000,
      explanation: 'Reversionary interest ≈ 3,000,000*(1/0.07)*PV(3y@7%).'
    },
    {
      id: 'Q016',
      topic: 'income_tr',
      type: 'single',
      level: 'medium',
      stem: 'Equivalent yield is best interpreted as:',
      options: [
        'A cap on term yield',
        'A floor for reversionary yield',
        'A weighted return representation across term and reversion cash flows',
        'A DCF-only discount rate'
      ],
      answer: 2,
      explanation: 'Equivalent yield summarizes expected return over both contracted and reversionary income.'
    },
    {
      id: 'Q017',
      topic: 'income_tr',
      type: 'numeric',
      level: 'hard',
      stem: 'T&R Practice (3-floor retail podium): modeled total value is approximately (HKD):',
      answer: 256646870,
      tolerance: 20000,
      explanation: 'Model output is about 256.647m, commonly rounded to 257m.'
    },
    {
      id: 'Q018',
      topic: 'income_tr',
      type: 'single',
      level: 'easy',
      stem: 'Why is term yield often tighter (lower) than reversionary yield?',
      options: [
        'Term cash flow is usually more certain',
        'Term rent always grows faster',
        'Term is always longer than reversion',
        'There is no such tendency'
      ],
      answer: 0,
      explanation: 'Higher certainty often implies lower risk premium and therefore lower required yield.'
    },

    {
      id: 'Q019',
      topic: 'dcf',
      type: 'single',
      level: 'easy',
      stem: 'Which statement is correct?',
      options: [
        'Discount rate equals market yield',
        'Discount rate usually represents required return',
        'Exit yield affects only year-1 cash flow',
        'DCF does not need growth assumptions'
      ],
      answer: 1,
      explanation: 'Course explicitly separates discount rate from property yield/cap rate.'
    },
    {
      id: 'Q020',
      topic: 'dcf',
      type: 'numeric',
      level: 'medium',
      stem: 'In DCF Example 1, implied annual rental growth is about (decimal):',
      answer: 0.035946,
      tolerance: 0.0001,
      explanation: 'Implied rental growth is approximately 3.59% p.a.'
    },
    {
      id: 'Q021',
      topic: 'dcf',
      type: 'numeric',
      level: 'hard',
      stem: 'Refurbishment exercise with asking price 120,000,000: NPV is approximately (HKD):',
      answer: 41794106,
      tolerance: 50000,
      explanation: 'Using the stated assumptions, NPV is around +41.79m.'
    },
    {
      id: 'Q022',
      topic: 'dcf',
      type: 'numeric',
      level: 'hard',
      stem: 'For the same exercise at 15% discount rate, maximum bid price at NPV=0 is approximately (HKD):',
      answer: 161794106,
      tolerance: 60000,
      explanation: 'The break-even acquisition value is about 161.79m.'
    },
    {
      id: 'Q023',
      topic: 'dcf',
      type: 'single',
      level: 'easy',
      stem: 'Which terminal value expression is correct under stable growth?',
      options: [
        'TV = CF_n/(r+g)',
        'TV = CF_(n+1)/(r-g)',
        'TV = CF_n*(r-g)',
        'TV = CF_(n+1)/(g-r)'
      ],
      answer: 1,
      explanation: 'Gordon growth terminal value uses next-period cash flow over (r-g).'
    },
    {
      id: 'Q024',
      topic: 'dcf',
      type: 'single',
      level: 'medium',
      stem: 'Holding cash flows constant, if discount rate rises, NPV generally:',
      options: ['Increases', 'Decreases', 'Stays unchanged', 'Moves randomly'],
      answer: 1,
      explanation: 'Higher discount rate lowers present value.'
    },

    {
      id: 'Q025',
      topic: 'residual',
      type: 'single',
      level: 'easy',
      stem: 'Core residual equation is:',
      options: [
        'Value = Rent / Yield',
        'Land = GDV - Development Cost - Profit',
        'Value = EBITDA / Multiple',
        'Value = Cost - Depreciation'
      ],
      answer: 1,
      explanation: 'Residual valuation back-solves land value from finished value less costs and profit.'
    },
    {
      id: 'Q026',
      topic: 'residual',
      type: 'numeric',
      level: 'medium',
      stem: 'In the Lee Nam Road residual template, GDV is approximately (HKD):',
      answer: 23264779335,
      tolerance: 200000,
      explanation: 'Template GDV is around 23.2648 billion.'
    },
    {
      id: 'Q027',
      topic: 'residual',
      type: 'numeric',
      level: 'medium',
      stem: 'In the same template, residual land value is approximately (HKD):',
      answer: 13943877151,
      tolerance: 200000,
      explanation: 'Residual land value is around 13.9439 billion (say 13.944 billion).'
    },
    {
      id: 'Q028',
      topic: 'residual',
      type: 'numeric',
      level: 'easy',
      stem: 'Accommodation Value (AV) in the Lee Nam Road template is approximately (HKD/ft²):',
      answer: 18297,
      tolerance: 20,
      explanation: 'Template AV is 18,297 per ft² GFA.'
    },
    {
      id: 'Q029',
      topic: 'residual',
      type: 'single',
      level: 'medium',
      stem: 'In this course, GDV should mainly reflect:',
      options: [
        'Forecast price 5 years ahead',
        'Current market pricing basis',
        'Developer’s target margin',
        'Lender’s financing quota'
      ],
      answer: 1,
      explanation: 'Course notes emphasize GDV as valuation-date market basis, not future speculative price.'
    },
    {
      id: 'Q030',
      topic: 'residual',
      type: 'single',
      level: 'easy',
      stem: 'Interest on land cost usually starts from:',
      options: ['Project completion date', 'Land acquisition date', 'First presale date', 'Only during void period'],
      answer: 1,
      explanation: 'Land cost is usually paid at acquisition and carries opportunity/finance cost from then.'
    },

    {
      id: 'Q031',
      topic: 'profits_cost',
      type: 'single',
      level: 'easy',
      stem: 'Profits method is most suitable for:',
      options: [
        'Highly liquid standardized apartments',
        'Trade-related specialized properties (e.g., hotels)',
        'Offices with abundant direct comparables',
        'Vacant land parcels'
      ],
      answer: 1,
      explanation: 'Used where market rent/sale evidence is limited and value is tied to trading potential.'
    },
    {
      id: 'Q032',
      topic: 'profits_cost',
      type: 'single',
      level: 'medium',
      stem: 'When deriving maintainable profit, which item is typically excluded?',
      options: ['Repairs', 'Wages', 'Rent and interest on invested capital', 'Insurance'],
      answer: 2,
      explanation: 'In this framework, rent is what is being estimated and capital interest is operator-specific finance structure.'
    },
    {
      id: 'Q033',
      topic: 'profits_cost',
      type: 'single',
      level: 'medium',
      stem: 'Dual capitalization means:',
      options: [
        'Capitalize total EBITDA directly only',
        'Split EBITDA into property and business components; capitalize property component',
        'Always apply DCF instead',
        'Use construction cost minus depreciation'
      ],
      answer: 1,
      explanation: 'Dual cap separates operating return from property return.'
    },
    {
      id: 'Q034',
      topic: 'profits_cost',
      type: 'numeric',
      level: 'easy',
      stem: 'Hotel example: adjusted EBITDA=50m. If required return=20%, capitalized earnings value is about (HKD):',
      answer: 250000000,
      tolerance: 500000,
      explanation: '50m / 20% = 250m.'
    },
    {
      id: 'Q035',
      topic: 'profits_cost',
      type: 'single',
      level: 'easy',
      stem: 'Which statement about DRC is correct?',
      options: [
        'DRC always equals market value',
        'DRC is replacement cost less deterioration and obsolescence',
        'DRC applies only to residential units',
        'DRC is only for tax filing'
      ],
      answer: 1,
      explanation: 'DRC is a cost-based construct and may not represent direct market exchange value.'
    },
    {
      id: 'Q036',
      topic: 'profits_cost',
      type: 'single',
      level: 'easy',
      stem: 'In this course, cost method is treated as:',
      options: ['Primary method', 'Method of last resort', 'Mandatory companion to DCF', 'Land-only method'],
      answer: 1,
      explanation: 'Cost method is often used where market and income evidence are weak.'
    },

    {
      id: 'Q037',
      topic: 'index_esg',
      type: 'single',
      level: 'easy',
      stem: 'What is the key purpose of chain-linking in property indices?',
      options: [
        'Ignore sample changes over time',
        'Maintain comparability when sample basket changes',
        'Replace all regressions',
        'Forecast prices directly'
      ],
      answer: 1,
      explanation: 'Chain-linking bridges index movement across changing constituent sets.'
    },
    {
      id: 'Q038',
      topic: 'index_esg',
      type: 'numeric',
      level: 'easy',
      stem: 'In the property index chain-linking example, final index value is approximately (base=100):',
      answer: 104.388,
      tolerance: 0.05,
      explanation: 'Computed result is approximately 104.39.'
    },
    {
      id: 'Q039',
      topic: 'index_esg',
      type: 'single',
      level: 'medium',
      stem: 'A common repeat-sales specification is:',
      options: [
        'Price regressed only on area',
        'Log price regressed on time dummies',
        'Rent regressed on building age only',
        'NOI regressed on vacancy only'
      ],
      answer: 1,
      explanation: 'Course notes describe LnP as a function of time dummy variables.'
    },
    {
      id: 'Q040',
      topic: 'index_esg',
      type: 'single',
      level: 'medium',
      stem: 'Which is a direct ESG-to-cash-flow transmission channel?',
      options: [
        'Tenant demand and occupancy stability',
        'Exam duration',
        'Project naming convention',
        'Unit number format'
      ],
      answer: 0,
      explanation: 'ESG affects occupancy, operating cost, financing terms, and hence cash flow.'
    },

    {
      id: 'Q041',
      topic: 'hkis',
      type: 'single',
      level: 'easy',
      stem: 'Which element is essential in HKIS/IVS Market Value definition?',
      options: [
        'Forced disposal',
        'Willing buyer/willing seller after proper marketing',
        'Public auction only',
        'Residential property only'
      ],
      answer: 1,
      explanation: 'Definition includes willing parties, arm’s-length transaction, proper marketing, valuation date.'
    },
    {
      id: 'Q042',
      topic: 'hkis',
      type: 'single',
      level: 'medium',
      stem: 'HKIS treatment of the term "forced sale value" is:',
      options: [
        'Recommended as a default basis',
        'Acceptable without restriction',
        'Should not be used in reports',
        'Allowed only verbally'
      ],
      answer: 2,
      explanation: 'VS 2.4.2 indicates the term is no longer supported by HKIS.'
    },
    {
      id: 'Q043',
      topic: 'hkis',
      type: 'single',
      level: 'easy',
      stem: 'Which item is NOT part of minimum valuation report content?',
      options: [
        'Purpose and basis of valuation',
        'Valuation date and assumptions',
        'Sources and scope of investigation',
        'Student GPA'
      ],
      answer: 3,
      explanation: 'VS6 lists mandatory valuation content; unrelated personal metrics are irrelevant.'
    },
    {
      id: 'Q044',
      topic: 'hkis',
      type: 'single',
      level: 'medium',
      stem: 'If the figure is Investment Value/Worth, the report should:',
      options: [
        'Call it Market Value anyway',
        'Omit basis for flexibility',
        'Clearly state it is NOT Market Value',
        'Keep it implied only'
      ],
      answer: 2,
      explanation: 'VS6.8 requires clear distinction between Market and Non-Market value.'
    },
    {
      id: 'Q045',
      topic: 'hkis',
      type: 'single',
      level: 'easy',
      stem: 'HKIS expectation on inspection is:',
      options: [
        'Inspection can be permanently skipped',
        'Subject inspection is generally mandatory unless justified and disclosed',
        'Client statement alone is enough',
        'Inspect comparables only'
      ],
      answer: 1,
      explanation: 'VS4 requires adequate inspection/investigation, with clear disclosure if departed.'
    },
    {
      id: 'Q046',
      topic: 'hkis',
      type: 'single',
      level: 'medium',
      stem: 'Special assumptions should generally be:',
      options: [
        'As aggressive as possible',
        'Used without client agreement',
        'Realistic, relevant, and valid for the assignment',
        'Chosen to maximize value'
      ],
      answer: 2,
      explanation: 'VS2.3 requires special assumptions to be realistic/relevant/valid and agreed in writing.'
    }
  ],

  flashcards: [
    { id: 'F001', topic: 'basics', front: 'PV/FV relationship?', back: 'FV = PV*(1+r)^t and PV = FV/(1+r)^t.' },
    { id: 'F002', topic: 'basics', front: 'Annuity in advance vs in arrears?', back: 'PV(advance) = PV(arrears) * (1+r), same CF/r/N.' },
    { id: 'F003', topic: 'basics', front: 'Growth perpetuity formula?', back: 'PV = CF1/(r-g), with r > g.' },
    { id: 'F004', topic: 'basics', front: 'Why frequency matching matters?', back: 'Cash-flow periodicity must match rate periodicity to avoid valuation bias.' },

    { id: 'F005', topic: 'direct_comp', front: 'Two-step comparison workflow?', back: 'De-valuation to extract unit metrics, then valuation of the subject.' },
    { id: 'F006', topic: 'direct_comp', front: 'Most common direct-comparison error?', back: 'Comparing total prices/rents directly without normalization.' },
    { id: 'F007', topic: 'direct_comp', front: 'Best comparable evidence checklist?', back: 'Recent, nearby, same use, similar size/tenure, least adjustments.' },
    { id: 'F008', topic: 'direct_comp', front: 'What is ITZA used for?', back: 'Retail adjustment method based on frontage-depth zoning value.' },

    { id: 'F009', topic: 'income_tr', front: 'T&R core equation?', back: 'Value = Term Interest + Reversionary Interest.' },
    { id: 'F010', topic: 'income_tr', front: 'Passing rent vs market rent?', back: 'Passing = currently received contractual rent; market rent = valuation-date market level.' },
    { id: 'F011', topic: 'income_tr', front: 'YP and yield relation?', back: 'YP(perpetuity) = 1 / yield.' },
    { id: 'F012', topic: 'income_tr', front: 'Equivalent yield meaning?', back: 'Single yield proxy for blended term and reversion return profile.' },

    { id: 'F013', topic: 'dcf', front: 'Three DCF anchors?', back: 'Cash-flow path, discount rate, exit/terminal assumptions.' },
    { id: 'F014', topic: 'dcf', front: 'Discount rate equals yield?', back: 'No. Discount rate reflects required return; yield/cap rate is income-to-value ratio.' },
    { id: 'F015', topic: 'dcf', front: 'Terminal value formula?', back: 'TV = CF_(n+1)/(r-g).' },
    { id: 'F016', topic: 'dcf', front: 'Investment decision test?', back: 'Under same assumptions: NPV>0 and IRR>required return indicate attractiveness.' },

    { id: 'F017', topic: 'residual', front: 'Residual core identity?', back: 'Land value = GDV - development costs - developer profit.' },
    { id: 'F018', topic: 'residual', front: 'AV definition?', back: 'Accommodation Value = residual land value / GFA.' },
    { id: 'F019', topic: 'residual', front: 'How to interpret GDV here?', back: 'Current market gross development value basis, not speculative future pricing.' },
    { id: 'F020', topic: 'residual', front: 'Typical interest simplification?', back: 'Construction cost often half-period interest; land cost from acquisition date.' },

    { id: 'F021', topic: 'profits_cost', front: 'Where is profits method used?', back: 'Trade-related specialized assets with limited direct market evidence.' },
    { id: 'F022', topic: 'profits_cost', front: 'Dual capitalization logic?', back: 'Split adjusted earnings into business and property portions, capitalize property portion.' },
    { id: 'F023', topic: 'profits_cost', front: 'DRC definition?', back: 'Replacement cost less physical deterioration and obsolescence/optimization deductions.' },
    { id: 'F024', topic: 'profits_cost', front: 'Cost method role?', back: 'Often method of last resort when market/income evidence is weak.' },

    { id: 'F025', topic: 'index_esg', front: 'Three main property index methods?', back: 'Hedonic, repeat-sales, valuation-based (appraisal-based).' },
    { id: 'F026', topic: 'index_esg', front: 'Why chain-linking?', back: 'To preserve comparability when index constituents change.' },
    { id: 'F027', topic: 'index_esg', front: 'How ESG enters valuation?', back: 'Through value drivers, risk drivers, and direct cash-flow assumptions.' },
    { id: 'F028', topic: 'index_esg', front: 'ESG reporting expectation?', back: 'Show compliance, value impact, risk horizon, and evidence basis in report narrative.' },

    { id: 'F029', topic: 'hkis', front: 'Market Value core elements?', back: 'Valuation date, proper marketing, willing buyer/seller, arm’s-length transaction.' },
    { id: 'F030', topic: 'hkis', front: 'Minimum report disclosures?', back: 'Purpose, basis, valuation date, assumptions, scope, data sources, value conclusion.' },
    { id: 'F031', topic: 'hkis', front: 'Special assumption requirements?', back: 'Must be realistic, relevant, valid, and agreed in writing.' },
    { id: 'F032', topic: 'hkis', front: 'How to present non-market value?', back: 'Clearly state it is not Market Value and specify the basis (e.g., Investment Value).' }
  ]
};
