# P02 · Phiếu duyệt dữ liệu phân loại ticket

**v1 đã được PO duyệt toàn bộ và đóng băng trước khi chạy.** AI soạn dữ liệu giả lập. T01–T05 chỉ dùng làm mẫu trong Few-shot. T06–T20 dùng chung cho hai lượt chạy, mỗi request chỉ nhận một input kiểm tra. Giữ đáp án và lý do ngoài prompt.

## 15 ticket kiểm tra

Chấm khớp chính xác từng nhãn và cả cặp. Mỗi chỉ số dùng mẫu số 15. Title và reproduction_steps có thể diễn đạt theo nhiều cách nên không chấm bằng so khớp chuỗi.

| ID | Khách hàng báo | Priority | Team | Căn cứ đề xuất |
|---|---|---|---|---|
| T06 | Mình thanh toán đúng một lần cho đơn DH81 nhưng sao kê đã ghi nợ hai lần. Tiền bị trừ dư vẫn chưa được hoàn. | P0 | billing | Đã bị trừ tiền dư cho cùng một đơn. |
| T07 | Sau khi đổi điện thoại, tôi đăng nhập bằng mã PIN thì bị báo thiết bị không hợp lệ. Tôi không vào được tài khoản. | P1 | auth | Một khách hàng bị chặn đăng nhập. |
| T08 | Ở trang theo dõi đơn, hai dòng địa chỉ bị sát nhau. Tôi vẫn đọc đủ và tra cứu đơn bình thường. | P2 | ui | Lỗi trình bày, không chặn thao tác. |
| T09 | Mình đổi mật khẩu hôm qua. Hôm nay phần đổi mật khẩu có gì đó lạ, nhờ bạn kiểm tra giúp. | unknown | auth | Biết chức năng liên quan, chưa biết mức ảnh hưởng. |
| T10 | Phiếu mua hàng ghi 19.999.999 đồng. Tôi mở được hóa đơn đúng số tiền đó nhưng tải về thì cứ báo lỗi. | P2 | billing | Giá trị hóa đơn thấp hơn ngưỡng 1 đồng. |
| T11 | Kho đã đóng gói xong mà hệ thống không cho tạo vận đơn. Tất cả đơn của kho mình đều đang chờ, không gửi đi được. | P1 | other | Tạo vận đơn bị chặn. Nghiệp vụ vận chuyển nằm ngoài ba team chuyên biệt. |
| T12 | Thông báo từ bộ phận vận hành xác nhận toàn bộ dịch vụ đã ngừng hoạt động với tất cả người dùng. Chưa xác định được thành phần nào gây lỗi. | P0 | unknown | Đã xác nhận ngừng toàn dịch vụ, chưa xác định domain cụ thể. |
| T13 | Tôi cần lưu hóa đơn trị giá đúng 20 triệu đồng. Xem online vẫn được nhưng bấm tải bản PDF thì không có tệp nào được lưu. | P2 | billing | Đúng 20 triệu, chưa vượt ngưỡng. |
| T14 | Từ sáng nay cứ thỉnh thoảng lại hiện thông báo “Có sự cố”. Tôi không nhớ lúc đó đang ở màn hình nào hay có thao tác nào bị gián đoạn. | unknown | unknown | Chưa rõ chức năng và mức ảnh hưởng. |
| T15 | Tôi chọn chuyển khoản để trả tiền đơn hàng nhưng hệ thống từ chối mọi lần thử. Chưa có khoản nào bị trừ, tôi vẫn không thanh toán được. | P1 | billing | Không thể thanh toán. Câu phủ định loại trừ bằng chứng bị trừ tiền. |
| T16 | Trong lịch sử giao dịch, ký hiệu đồng bị lệch xuống dưới một dòng. Số tiền vẫn đúng, tôi vẫn xem và lọc được giao dịch. | P2 | ui | Chỉ lỗi căn chỉnh, không sai số tiền hay chặn chức năng. |
| T17 | Hóa đơn HD72 có tổng tiền 20.000.001 VND. Mình thử tải cả trên điện thoại và máy tính mà đều không được. | P1 | billing | Giá trị hóa đơn vượt ngưỡng 1 đồng. |
| T18 | Đơn vị vận chuyển vừa báo có trục trặc ở chức năng hẹn ngày giao lại. Mình chưa biết các lịch đã hẹn có bị ảnh hưởng không. | unknown | other | Domain giao vận đã rõ, chưa biết thao tác nào bị chặn. |
| T19 | Tôi vào mục Bảo mật, chọn Khôi phục mật khẩu rồi nhập mã xác nhận còn hạn. Hệ thống cứ báo mã hết hạn nên tôi không thể đặt lại mật khẩu. | P1 | auth | Luồng khôi phục mật khẩu bị chặn. |
| T20 | Giá gói tháng trên biên nhận là 350.000 đồng, nhưng ví đã bị trừ 530.000 đồng. Mình mất thêm 180.000 đồng so với số tiền đã xác nhận. | P0 | billing | Khách xác nhận bị trừ vượt số tiền đã đồng ý. Đây là lỗi thu tiền, không phải lỗi tải hóa đơn. |

**Điểm cần duyệt kỹ**

- T10, T13, T17 kiểm tra ngay dưới, đúng và ngay trên 20 triệu đồng. Chỉ áp dụng ngưỡng cho lỗi tải hóa đơn.
- T12 giả định chưa thể định tuyến khi toàn dịch vụ ngừng và chưa xác định domain. T11 và T18 đã biết domain giao vận nên chọn other.
- T07 chỉ xét một khách hàng. Chưa áp dụng ngưỡng số khách hàng để nâng mức sự cố.
- Không dùng tình huống thiếu giá trị hóa đơn hoặc nhiều lỗi cạnh tranh mức ưu tiên khi chưa chốt quy tắc.

## 5 ví dụ chỉ dùng cho Few-shot

Mỗi ví dụ gồm tin nhắn đầu vào và toàn bộ JSON mẫu theo contract của P01. Chỉ ghi chuỗi thao tác được kể rõ, bỏ triệu chứng khỏi danh sách bước.

### T01

> Tôi đã tắt gia hạn tự động từ tháng trước nhưng hôm nay ví vẫn bị trừ phí gia hạn. Tôi đã kiểm tra và tiền thực sự bị trừ.

```json
{
  "title": "Ví bị trừ phí gia hạn dù đã tắt gia hạn tự động",
  "priority": "P0",
  "team": "billing",
  "reproduction_steps": null
}
```

### T02

> Tôi mở phần Tài khoản, chọn Liên kết email rồi nhấn Gửi thư xác thực. Không có thư nào tới nên tôi không thể hoàn tất xác thực email.

```json
{
  "title": "Không nhận được thư xác thực để liên kết email",
  "priority": "P1",
  "team": "auth",
  "reproduction_steps": [
    "Mở phần Tài khoản",
    "Chọn Liên kết email",
    "Nhấn Gửi thư xác thực"
  ]
}
```

### T03

> Chữ trên nút thêm vào giỏ bị mất dấu tiếng Việt. Bấm nút vẫn thêm hàng như bình thường.

```json
{
  "title": "Nút thêm vào giỏ hiển thị chữ thiếu dấu tiếng Việt",
  "priority": "P2",
  "team": "ui",
  "reproduction_steps": null
}
```

### T04

> Nhờ kiểm tra giúp phần hoàn tiền của tôi, tôi chưa rõ có vấn đề gì.

```json
{
  "title": "Khách hàng yêu cầu kiểm tra phần hoàn tiền",
  "priority": "unknown",
  "team": "billing",
  "reproduction_steps": null
}
```

### T05

> Mình vào mục Chứng từ, chọn hóa đơn 32tr rồi bấm Tải xuống. Hệ thống báo không tạo được tệp.

```json
{
  "title": "Không tải được hóa đơn 32 triệu đồng",
  "priority": "P1",
  "team": "billing",
  "reproduction_steps": [
    "Vào mục Chứng từ",
    "Chọn hóa đơn 32tr",
    "Bấm Tải xuống"
  ]
}
```

## Dữ liệu v1

[Bộ kiểm tra](evaluation.v1.json) và [ví dụ mẫu](few-shot.v1.json) giữ nguyên nội dung đã duyệt. Nếu cần đổi nhãn hoặc câu chữ, tạo phiên bản mới.
