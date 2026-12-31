# Kiểm tra phiên bản 1.1.0

test-case-writer · 40 dòng · description 378 ký tự.

## raw

| ID | Nhóm | Nhãn | Thực tế | Kết quả |
|---|---|---|---|---|
| S03-01 | direct | true | false | FN |
| S03-02 | direct | true | true | TP |
| S03-03 | direct | true | true | TP |
| S03-04 | direct | true | true | TP |
| S03-05 | direct | true | true | TP |
| S03-06 | mixed | true | true | TP |
| S03-07 | mixed | true | true | TP |
| S03-08 | mixed | true | true | TP |
| S03-09 | mixed | true | true | TP |
| S03-10 | mixed | true | true | TP |
| S03-11 | theory | false | false | TN |
| S03-12 | theory | false | false | TN |
| S03-13 | theory | false | false | TN |
| S03-14 | theory | false | false | TN |
| S03-15 | near-miss | false | false | TN |
| S03-16 | near-miss | false | false | TN |
| S03-17 | theory | false | false | TN |
| S03-18 | near-miss | false | false | TN |
| S03-19 | near-miss | false | false | TN |
| S03-20 | near-miss | false | false | TN |

TP 9, FP 0, FN 1, TN 10. Precision 100.0%, recall 90.0%.

| Nhánh | Dimension | Mốc đúng duy nhất | Số đạt / 6 | Sai kỳ vọng |
|---|---|---|---|---|
| baseline | title | 119, 120, 121, 0 | 4 | — |
| v1 | title | 1, 120, 121, 0 | 4 | 500 |
| v2 | title | 0, 1, 120, 121 | 4 | — |
| baseline | count | 1, 20, 21 | 3 | 0 |
| v1 | count | 0, 1, 20, 21 | 4 | — |
| v2 | count | 0, 1, 2, 20, 21 | 5 | — |
| baseline | step | 1, 2 | 2 | 51, 100, 500 |
| v1 | step | 500, 501, 0, 1 | 4 | 1 |
| v2 | step | 0, 1 | 2 | 2, 21 |

Tổng trên 18 mốc · {"baseline":9,"v1":12,"v2":11}

## final

| ID | Nhóm | Nhãn | Thực tế | Kết quả |
|---|---|---|---|---|
| S03-01 | direct | true | true | TP |
| S03-02 | direct | true | true | TP |
| S03-03 | direct | true | true | TP |
| S03-04 | direct | true | true | TP |
| S03-05 | direct | true | true | TP |
| S03-06 | mixed | true | true | TP |
| S03-07 | mixed | true | true | TP |
| S03-08 | mixed | true | true | TP |
| S03-09 | mixed | true | true | TP |
| S03-10 | mixed | true | true | TP |
| S03-11 | theory | false | false | TN |
| S03-12 | theory | false | false | TN |
| S03-13 | theory | false | false | TN |
| S03-14 | theory | false | false | TN |
| S03-15 | near-miss | false | false | TN |
| S03-16 | near-miss | false | false | TN |
| S03-17 | theory | false | false | TN |
| S03-18 | near-miss | false | false | TN |
| S03-19 | near-miss | false | false | TN |
| S03-20 | near-miss | false | false | TN |

TP 10, FP 0, FN 0, TN 10. Precision 100.0%, recall 100.0%.

| Nhánh | Dimension | Mốc đúng duy nhất | Số đạt / 6 | Sai kỳ vọng |
|---|---|---|---|---|
| baseline | title | 0, 120, 121 | 3 | 1 |
| v1 | title | 1, 120, 121, 0 | 4 | 500 |
| v2 | title | 0, 1, 119, 120, 121 | 5 | — |
| baseline | count | 1, 20, 21 | 3 | 0 |
| v1 | count | 0, 1, 20, 21 | 4 | — |
| v2 | count | 0, 1, 2, 19, 20, 21 | 6 | — |
| baseline | step | 1, 2 | 2 | 51, 100, 500 |
| v1 | step | 500, 501, 0 | 3 | 1, 21 |
| v2 | step | 0, 1, 2, 499, 500, 501 | 6 | — |

Tổng trên 18 mốc · {"baseline":8,"v1":11,"v2":17}
