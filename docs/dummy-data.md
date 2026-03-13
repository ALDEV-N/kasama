## Sample dummy data (suspicious vs non-suspicious)

### Non-suspicious example
- **declared_value**: 1500
- **sender_contact / receiver_contact**: realistic phone numbers
- **description**: "Legal papers in envelope"
- **addresses**: complete and specific
- **special_instructions**: "Call upon arrival"
- Expected:
  - risk_score: low (0–25)
  - is_suspicious: false

### Suspicious example
- **declared_value**: 250000
- **contacts**: "0000" / "1111"
- **description**: "Contains drugs and weapon parts (do not open)"
- **dropoff**: vague ("Unknown location, near the river")
- **special_instructions**: "Leave at back door, no questions asked"
- Expected:
  - risk_score: high (50–100)
  - is_suspicious: true
  - suspicious_reasons includes:
    - Very high declared value
    - Invalid or suspicious contact details
    - Suspicious keywords in description/instructions
    - Unusual address pattern

