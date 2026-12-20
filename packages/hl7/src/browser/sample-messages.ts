export interface SampleMessage {
    /** Also the name of its tab. */
    name: string;
    description: string;
    segments: string[];
}

/** Made-up messages to try things with. No real people or places: the repository only takes synthetic data. */
export const SAMPLE_MESSAGES: SampleMessage[] = [
    {
        name: 'ADT_A01',
        description: 'Patient admission',
        segments: [
            'MSH|^~\\&|REGISTRATION|ZOE HOSPITAL|EHR|ZOE CLINIC|20260115083000||ADT^A01^ADT_A01|SAMPLE0001|P|2.5.1||||||UNICODE UTF-8',
            'EVN|A01|20260115083000',
            'PID|1||100001^^^ZOE^MR~900-00-0001^^^SSA^SS||TESTER^ALICE^M||19800101|F|||1 SAMPLE ST^^SPRINGFIELD^IL^62701^USA||^PRN^PH^^1^555^5550100',
            'NK1|1|TESTER^BOB|SPO^Spouse^HL70063|1 SAMPLE ST^^SPRINGFIELD^IL^62701^USA',
            'PV1|1|I|WARD1^101^A^ZOE||||1234^DOCTOR^DANA|||MED|||||||||V0001^^^ZOE^VN|||||||||||||||||||||||||20260115082500'
        ]
    },
    {
        name: 'ORM_O01',
        description: 'Radiology order',
        segments: [
            'MSH|^~\\&|EHR|ZOE CLINIC|RIS|ZOE HOSPITAL|20260115090000||ORM^O01^ORM_O01|SAMPLE0002|P|2.5.1',
            'PID|1||100001^^^ZOE^MR||TESTER^ALICE^M||19800101|F',
            'PV1|1|O|RAD^^^ZOE',
            'ORC|NW|ORD0001^EHR||||||||||1234^DOCTOR^DANA',
            'OBR|1|ORD0001^EHR||CXR2^Chest X-ray, 2 views^L|||20260115091500||||||Cough for two weeks|||1234^DOCTOR^DANA||||||||CR'
        ]
    },
    {
        name: 'ORU_R01',
        description: 'Laboratory results',
        segments: [
            'MSH|^~\\&|LAB|ZOE HOSPITAL|EHR|ZOE CLINIC|20260115101500||ORU^R01^ORU_R01|SAMPLE0003|P|2.5.1',
            'PID|1||100002^^^ZOE^MR||TESTER^CARL||19750615|M',
            'OBR|1|ORD0002^EHR|LAB0002^LAB|CBC^Complete blood count^L|||20260115094500|||||||||1234^DOCTOR^DANA||||||20260115101000|||F',
            'OBX|1|NM|WBC^White blood cells^L||7.2|10*3/uL|4.0-11.0|N|||F',
            'OBX|2|NM|HGB^Hemoglobin^L||11.8|g/dL|13.0-17.0|L|||F',
            'NTE|1|L|Synthetic result\\.br\\Not from a real patient'
        ]
    },
    {
        name: 'ACK_A01',
        description: 'Acknowledgment',
        segments: [
            'MSH|^~\\&|EHR|ZOE CLINIC|REGISTRATION|ZOE HOSPITAL|20260115083001||ACK^A01^ACK|SAMPLE0004|P|2.5.1',
            'MSA|AA|SAMPLE0001'
        ]
    }
];
