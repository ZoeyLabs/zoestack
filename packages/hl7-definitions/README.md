# zoestack-hl7-definitions

Names and data types of HL7 v2 segments, fields and components, and the meaning of their codes. No dependencies, so it can run anywhere.

```ts
import { describe, findMeaning } from 'zoestack-hl7-definitions';

describe({ segment: 'PID', field: 5, component: 1 }); // { name: 'Family Name', dataType: 'FN' }
describe({ segment: 'PID', field: 8 })?.table;        // '0001'
findMeaning('0001', 'F')?.text;                       // 'Female'
describe({ segment: 'ZPI', field: 1 });               // undefined
```

## Where the data comes from

| File | Content | Source |
|---|---|---|
| `src/open-data.ts` | 33 segments and the common data types | HL7's [v2-to-fhir](https://github.com/HL7/v2-to-fhir), Apache 2.0. Generated, don't edit. |
| `src/open-tables.ts` | 93 code tables | [HL7 Terminology](https://github.com/HL7/UTG), CC0. Generated, don't edit. |
| `src/table-links.ts` | Which field uses which table | Written for ZoeStack |
| `src/own-data.ts` | Segment names, and ACC, BHS, BTS, ERR, FHS, FTS, GT1 and IN2 | Written for ZoeStack |

`userDefined` marks tables where HL7 only suggests the codes, so a site may use them differently. A code without a meaning is not necessarily wrong.

There is one set of names and codes for all HL7 versions. They are the current ones, so a 2.3 message may officially use a slightly different name.

## License rules

HL7's [IP policy](https://www.hl7.org/legal/ippolicy.cfm) does not let non-members build the standard itself into a product. So:

- Only add data that comes with its own open license, and list it in `NOTICE` here and in the repository root.
- Write everything else in our own words. Never paste from the standard, or from packages that copied it, such as `@glion/profiles` or `hl7-dictionary`.
- Anything we distribute must include `LICENSE` and `NOTICE`.

The generator refuses any table that HL7 doesn't mark as CC0. HL7's permission doesn't cover content that belongs to others, such as LOINC, SNOMED CT, CPT or ICD, so check who owns a table before linking it. Table 0112 (discharge disposition) is left out for that reason.

## Updating

Change the commits in `scripts/generate.ts`, follow the steps at the top of that file, and review the differences.
