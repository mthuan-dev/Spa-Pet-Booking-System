-- Demo data exported from XAMPP on 2026-12-03.
-- Import ONLY into an empty schema. Existing IDs/emails will conflict.
-- Hibernate creates tables first (defer-datasource-initialization: true).
-- Enable spring.sql.init.mode=always for initial loading only, then use never.
-- Parent tables precede children so foreign keys remain enabled.
-- Keep matching uploaded image files; SQL contains paths only.
-- Password hashes and exported records are preserved unchanged.
-- nhật nhẩu là $$%73248hfsjs nheonheo+123 dhsfg nhiểu nhôn?
-- nguoidung
INSERT INTO `nguoidung` (`manguoidung`, `email`, `googleid`, `hoten`, `matkhau`, `ngaycapnhat`, `ngaytao`, `nhacungcap`, `sodienthoai`, `trangthai`, `vaitro`) VALUES
(1, 'truongm.vuu@gmail.com', NULL, 'Trương Minh Vũ', '$2a$10$IRPmrk7vepwIGFgrZqRWHOiobfYPfalbRrOzYvFMwv0MsaBi55bNK', '2026-12-03 15:20:15.000000', '2026-12-03 15:20:15.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(2, 'hangiahao2004@gmail.com', NULL, 'Hàn Gia Hào', '$2a$10$txeLvXewpLXo7HBt5cDS4OVfhVh6WsmvPNcyhHf1e3qwZC.ztYPl6', '2026-12-03 15:24:24.000000', '2026-12-03 15:24:24.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(3, '9tuankhoi6@gmail.com', NULL, 'Nguyễn Phạm Tuấn Khôi', '$2a$10$LTEGfUacK6ETGoessWbBSuESgoEqPBfHpTXVd4w0cyuNI/JJ1WM7G', '2026-12-03 15:24:47.000000', '2026-12-03 15:24:47.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(4, 'nmthuan645@gmail.com', NULL, 'Nguyễn Minh Thuận', '$2a$10$AP8ODJ0beTUyMospbjh8xup4RU/A580UYYewY6iW4WWcf6AhbbUka', '2026-12-03 15:25:08.000000', '2026-12-03 15:25:08.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(5, 'khoanguyen22005@gmail.com', NULL, 'Khoa Nguyễn', '$2a$10$O2ZykyzcRSVaqBn39R8B8efn46wJTm6fpmEqUtDEjeFvC04hY9u6a', '2026-12-03 15:25:50.000000', '2026-12-03 15:25:50.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(6, 'nguyenminhthuan2005a@gmail.com', '114531679991957099270', 'Thuận Minh', NULL, '2026-12-03 15:26:25.000000', '2026-12-03 15:26:25.000000', 'GOOGLE', NULL, 1, 'CUSTOMER'),
(7, 'minhtamol2888@gmail.com', NULL, 'Tâm Minh', '$2a$10$SJduvCxPwqTWK26mOsFcTuBD4iD82v7MzFlH1bsOA2eTKMgbZUyai', '2026-12-03 17:29:00.000000', '2026-12-03 15:27:03.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(8, 'hphat8244@gmail.com', NULL, 'Huy Phát', '$2a$10$GBGb95HRdvoZyp8reZxAneN6QEvI0j3MakTVvdKmd88QSM8vQrrk.', '2026-12-03 15:27:25.000000', '2026-12-03 15:27:25.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(9, 'kduy53450@gmail.com', NULL, 'Khánh Duy', '$2a$10$dA3so8EckYFF/gxlmnoSK.1f0i.ormeX44pmbnN6mAqcLKDEc/5eS', '2026-12-03 15:27:48.000000', '2026-12-03 15:27:48.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(10, 'huyyyyydd22@gmail.com', NULL, 'Huy Trúc', '$2a$10$jkC0gI2TtI8DlqOPT8vGQ.qbKjxNMzdeQiiULHRit4SrlToBnAf62', '2026-12-03 15:28:11.000000', '2026-12-03 15:28:11.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(11, 'gtho58089@gmail.com', NULL, 'Khánh Thơ', '$2a$10$FwL.7yB6htnw2Hy2CAroruAD2u4m.Gv2jKExJw5.mF9HBtEfgav4y', '2026-12-03 15:28:33.000000', '2026-12-03 15:28:33.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(12, 'ngocthanhpham5529@gmail.com', NULL, 'Ngọc Phạm', '$2a$10$AY2Q8utRaIUPFb8T2dEoz.7ZBq.9mGMW4EbutLBWSDq6sIGugszDy', '2026-12-03 15:28:50.000000', '2026-12-03 15:28:50.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(13, 'ttu817205@gmail.com', NULL, 'Trần Tú', '$2a$10$eLkjNnpXp0FvHkKX2tuqh.DZgXu.qM9geKmmIGb5xQzSmy.1bF7rC', '2026-12-03 15:29:09.000000', '2026-12-03 15:29:09.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(14, 'tchi66527@gmail.com', NULL, 'Chí Thiện', '$2a$10$VmkH.91JkyB7pYcPUbOWt.uqdxKhtPVcNLgDiarrh6nCJ5dOti0Qu', '2026-12-03 15:29:28.000000', '2026-12-03 15:29:28.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(15, 'an8089964@gmail.com', NULL, 'Ân Huỳnh', '$2a$10$6QWTHKvsrlRmT5Qzf15cHO4VN9zq7YGdg2HMYW.sN/nVXJEQvaCXe', '2026-12-03 15:29:48.000000', '2026-12-03 15:29:48.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(16, 'tut774175@gmail.com', NULL, 'Thái Tú', '$2a$10$omKq176/vYN.f0YfLqGGdefno9cWwEBQwnhriqwQQUkYJOK1OjTuq', '2026-12-03 15:30:06.000000', '2026-12-03 15:30:06.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(17, 'vutruong2234a@gmail.com', NULL, 'Anh Vũ', '$2a$10$UtVitxK9SCpOBzX7A0v2/u9paFHgZMmAdNU60KPxL6WUs6pjvRGKi', '2026-12-03 16:43:07.000000', '2026-12-03 16:43:07.000000', 'LOCAL', NULL, 1, 'CUSTOMER');

-- dichvu
INSERT INTO `dichvu` (`madichvu`, `hinhanh`, `loaidichvu`, `mota`, `ngaycapnhat`, `ngaytao`, `ten`, `thoiluongphut`, `trangthai`) VALUES
(1, '/uploads/services/2fd5df1c-174b-462c-97b0-66c1143de508.jpg', 'SINGLE', 'Làm sạch da và lông bằng sữa tắm dành riêng cho chó hoặc mèo. Sấy khô và chải hoàn thiện, giúp bé sạch sẽ, thơm tho sau mỗi lần chăm sóc.', '2026-12-03 16:01:47.000000', '2026-12-03 16:01:47.000000', 'Tắm sạch và Sấy khô', 60, 1),
(2, '/uploads/services/e49c287a-eb67-4102-972e-e351bd1375b2.jpg', 'SINGLE', 'Cắt tỉa và chỉnh dáng bộ lông theo giống, tình trạng lông và mong muốn của chủ nuôi. Giúp diện mạo gọn gàng, thuận tiện chăm sóc hằng ngày. Không bao gồm tắm sấy.', '2026-12-03 16:06:44.000000', '2026-12-03 16:06:44.000000', 'Cắt tỉa lông tạo kiểu', 60, 1),
(3, '/uploads/services/f41e8e73-8ffb-449b-8669-ad02079c23ab.png', 'SINGLE', 'Chải bỏ lông rụng và gỡ các búi rối nhẹ bằng dụng cụ phù hợp. Giúp bộ lông thông thoáng, mềm mượt và dễ chăm sóc hơn. Không áp dụng cho lông bết rối nặng.', '2026-12-03 16:09:42.000000', '2026-12-03 16:09:42.000000', 'Chải lông và gỡ rối nhẹ', 30, 1),
(4, '/uploads/services/33101d26-5667-4f82-be1f-23c0fef876a3.jpg', 'SINGLE', 'Cắt ngắn và mài nhẵn đầu móng theo tình trạng thực tế. Giúp móng gọn gàng, giảm vướng víu khi bé đi lại và vui chơi.', '2026-12-03 16:10:12.000000', '2026-12-03 16:10:12.000000', 'Cắt và mài móng', 15, 1),
(5, '/uploads/services/a8f6c748-2197-4f0c-82fe-d4c38fffaa20.png', 'SINGLE', 'Làm sạch nhẹ nhàng vùng vành tai và phần tai ngoài bằng sản phẩm dành cho thú cưng. Dịch vụ chăm sóc vệ sinh thông thường, không bao gồm điều trị bệnh tai.', '2026-12-03 16:11:42.000000', '2026-12-03 16:11:42.000000', 'Vệ sinh tai ngoài', 15, 1),
(6, '/uploads/services/2950ed1d-e89c-4862-b823-bf408508eae9.png', 'SINGLE', 'Tỉa gọn lông quanh bàn chân, kẽ đệm chân và vùng vệ sinh. Giúp bé sạch sẽ, hạn chế bám bẩn và thuận tiện chăm sóc tại nhà.', '2026-12-03 16:14:00.000000', '2026-12-03 16:14:00.000000', 'Tỉa lông bàn chân và vùng vệ sinh', 30, 1),
(7, '/uploads/services/25ba44cd-c01a-4d43-b84d-55dd541e17ab.jpg', 'COMBO', 'Gói chăm sóc định kỳ gồm tắm sạch, sấy khô, cắt mài móng và vệ sinh tai ngoài. Phù hợp với các bé cần làm sạch và chăm sóc cơ bản trong một lần hẹn.', '2026-12-03 16:39:57.000000', '2026-12-03 16:39:57.000000', 'Combo Sạch thơm', 90, 1),
(8, '/uploads/services/841e0db5-c7bd-493e-a91f-26168c1b7732.png', 'COMBO', 'Kết hợp tắm sấy, chải lông gỡ rối nhẹ và tỉa gọn bàn chân, vùng vệ sinh. Giúp bộ lông sạch thoáng và dễ chăm sóc hằng ngày.', '2026-12-03 16:40:52.000000', '2026-12-03 16:40:52.000000', 'Combo Gọn gàng', 120, 1),
(9, '/uploads/services/a9cefd82-9fbf-46e4-9e45-713d6d1e85a0.jpg', 'COMBO', 'Gói làm đẹp gồm tắm sấy, chải lông gỡ rối nhẹ, cắt tỉa tạo kiểu, chăm sóc móng, vệ sinh tai ngoài và tỉa vùng vệ sinh. Phù hợp khi bé cần chăm sóc toàn diện.', '2026-12-03 16:41:23.000000', '2026-12-03 16:41:23.000000', 'Combo Làm đẹp toàn diện', 210, 1);

-- giadichvu
INSERT INTO `giadichvu` (`magiadichvu`, `cannangden`, `cannangtu`, `gia`, `loaithucung`, `madichvu`) VALUES
(1, 5.00, 0.00, 120000.00, 'DOG', 1),
(2, 10.00, 5.00, 170000.00, 'DOG', 1),
(3, 30.00, 10.00, 250000.00, 'DOG', 1),
(4, 5.00, 0.00, 150000.00, 'CAT', 1),
(5, 10.00, 5.00, 200000.00, 'CAT', 1),
(6, 30.00, 10.00, 290000.00, 'CAT', 1),
(7, 5.00, 0.00, 180000.00, 'DOG', 2),
(8, 10.00, 5.00, 250000.00, 'DOG', 2),
(9, 30.00, 10.00, 350000.00, 'DOG', 2),
(10, 5.00, 0.00, 220000.00, 'CAT', 2),
(11, 10.00, 5.00, 290000.00, 'CAT', 2),
(12, 30.00, 10.00, 390000.00, 'CAT', 2),
(13, 5.00, 0.00, 60000.00, 'DOG', 3),
(14, 10.00, 5.00, 90000.00, 'DOG', 3),
(15, 30.00, 10.00, 140000.00, 'DOG', 3),
(16, 5.00, 0.00, 80000.00, 'CAT', 3),
(17, 10.00, 5.00, 110000.00, 'CAT', 3),
(18, 30.00, 10.00, 160000.00, 'CAT', 3),
(19, 5.00, 0.00, 30000.00, 'DOG', 4),
(20, 10.00, 5.00, 40000.00, 'DOG', 4),
(21, 30.00, 10.00, 50000.00, 'DOG', 4),
(22, 5.00, 0.00, 40000.00, 'CAT', 4),
(23, 10.00, 5.00, 50000.00, 'CAT', 4),
(24, 30.00, 10.00, 60000.00, 'CAT', 4),
(25, 5.00, 0.00, 30000.00, 'DOG', 5),
(26, 10.00, 5.00, 40000.00, 'DOG', 5),
(27, 30.00, 10.00, 50000.00, 'DOG', 5),
(28, 5.00, 0.00, 40000.00, 'CAT', 5),
(29, 10.00, 5.00, 50000.00, 'CAT', 5),
(30, 30.00, 10.00, 60000.00, 'CAT', 5),
(31, 5.00, 0.00, 60000.00, 'DOG', 6),
(32, 10.00, 5.00, 80000.00, 'DOG', 6),
(33, 30.00, 10.00, 120000.00, 'DOG', 6),
(34, 5.00, 0.00, 70000.00, 'CAT', 6),
(35, 10.00, 5.00, 90000.00, 'CAT', 6),
(36, 30.00, 10.00, 130000.00, 'CAT', 6),
(37, 5.00, 0.00, 160000.00, 'DOG', 7),
(38, 10.00, 5.00, 220000.00, 'DOG', 7),
(39, 30.00, 10.00, 310000.00, 'DOG', 7),
(40, 5.00, 0.00, 210000.00, 'DOG', 8),
(41, 10.00, 5.00, 300000.00, 'DOG', 8),
(42, 30.00, 10.00, 450000.00, 'DOG', 8),
(43, 5.00, 0.00, 420000.00, 'DOG', 9),
(44, 10.00, 5.00, 590000.00, 'DOG', 9),
(45, 30.00, 10.00, 850000.00, 'DOG', 9),
(46, 5.00, 0.00, 200000.00, 'CAT', 7),
(47, 10.00, 5.00, 260000.00, 'CAT', 7),
(48, 30.00, 10.00, 360000.00, 'CAT', 7),
(49, 5.00, 0.00, 270000.00, 'CAT', 8),
(50, 10.00, 5.00, 350000.00, 'CAT', 8),
(51, 30.00, 10.00, 510000.00, 'CAT', 8),
(52, 5.00, 0.00, 530000.00, 'CAT', 9),
(53, 10.00, 5.00, 700000.00, 'CAT', 9),
(54, 30.00, 10.00, 970000.00, 'CAT', 9);

-- chitietcombo
INSERT INTO `chitietcombo` (`macombo`, `madichvucon`) VALUES
(7, 1),
(7, 4),
(7, 5),
(8, 1),
(8, 3),
(8, 6),
(9, 1),
(9, 2),
(9, 3),
(9, 4),
(9, 5),
(9, 6);

-- thucung
INSERT INTO `thucung` (`mathucung`, `cannang`, `giong`, `hinhanh`, `loaithucung`, `ngaycapnhat`, `ngaytao`, `tenthucung`, `trangthai`, `manguoidung`) VALUES
(1, 4.00, 'Mèo Anh lông ngắn', '/uploads/pets/03825b87-b064-49e4-8c34-1153453c3f0f.png', 'CAT', '2026-12-03 17:07:58.000000', '2026-12-03 17:07:58.000000', 'Mimi', 1, 17),
(2, 22.00, 'Husky', '/uploads/pets/001bf9b0-e3df-42fd-b043-b23e34652fc4.jpg', 'DOG', '2026-12-03 17:08:29.000000', '2026-12-03 17:08:29.000000', 'Lu', 1, 17),
(3, 4.50, 'poodle', '/uploads/pets/bd1e64bb-48e6-4d1a-ba79-8cb567a223db.png', 'DOG', '2026-12-03 17:10:52.000000', '2026-12-03 17:10:52.000000', 'Mít', 1, 6),
(4, 3.00, NULL, '/uploads/pets/a09a9a67-1125-4226-86e9-0bd55eb367c9.jpg', 'CAT', '2026-12-03 17:11:27.000000', '2026-12-03 17:11:27.000000', 'Mướp', 1, 6),
(5, 7.00, 'chó cỏ', NULL, 'DOG', '2026-12-03 17:35:22.000000', '2026-12-03 17:35:22.000000', 'Mực', 1, 7);

-- datlich
INSERT INTO `datlich` (`madatlich`, `cannangthucung`, `codedatlich`, `emaillienhe`, `ghichu`, `giobatdau`, `gioketthuc`, `hanthanhtoan`, `loaithucung`, `lydohuy`, `ngaycapnhat`, `ngayhen`, `ngaytao`, `sdtlienhe`, `tenlienhe`, `tenthucung`, `tongtien`, `trangthaidatlich`, `trangthaithanhtoan`, `manguoidung`, `manhanvien`, `mathucung`) VALUES
(1, 4.00, 'MEO-8569ba3af1234c6586f2', 'vutruong2234a@gmail.com', 'Bé hơi nhát', '08:00:00.000000', '08:30:00.000000', NULL, 'CAT', NULL, '2026-12-03 17:25:44.000000', '2026-12-04', '2026-12-03 17:25:44.000000', '', 'Anh Vũ', 'Mimi', 80000.00, 'PENDING', 'UNPAID', 17, 4, 1),
(2, 4.50, 'MEO-4b70c96c20484af1afb5', 'nguyenminhthuan2005a@gmail.com', '', '11:00:00.000000', '14:30:00.000000', '2026-12-03 17:42:29.000000', 'DOG', NULL, '2026-12-03 17:27:55.000000', '2026-12-05', '2026-12-03 17:27:29.000000', '', 'Thuận Minh', 'Mít', 420000.00, 'PENDING', 'PAID', 6, 2, 3),
(3, 7.00, 'MEO-4cf6adc4853c4afbaf66', 'minhtamol2888@gmail.com', '', '09:00:00.000000', '10:30:00.000000', NULL, 'DOG', NULL, '2026-12-03 17:35:41.000000', '2026-12-06', '2026-12-03 17:35:41.000000', '', 'Tâm Minh', 'Mực', 330000.00, 'PENDING', 'UNPAID', 7, 3, 5);

-- chitietdatlich
INSERT INTO `chitietdatlich` (`id`, `dahuy`, `gia`, `tendichvu`, `thoiluongphut`, `madatlich`, `madichvu`) VALUES
(1, 0, 80000.00, 'Chải lông và gỡ rối nhẹ', 30, 1, 3),
(2, 0, 420000.00, 'Combo Làm đẹp toàn diện', 210, 2, 9),
(3, 0, 250000.00, 'Cắt tỉa lông tạo kiểu', 60, 3, 2),
(4, 0, 80000.00, 'Tỉa lông bàn chân và vùng vệ sinh', 30, 3, 6);

-- thanhtoan
INSERT INTO `thanhtoan` (`mathanhtoan`, `message`, `ngaycapnhat`, `ngaytao`, `phuongthuc`, `sotien`, `thoigianthanhtoan`, `trangthai`, `vnp_bank_code`, `vnp_bank_tran_no`, `vnp_card_type`, `vnp_expires_at`, `vnp_payment_url`, `vnp_response_code`, `vnp_transaction_no`, `vnp_transaction_status`, `vnp_txn_ref`, `madatlich`) VALUES
(1, NULL, '2026-12-03 17:25:44.000000', '2026-12-03 17:25:44.000000', 'CASH', 80000.00, NULL, 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1),
(2, 'Payment successful', '2026-12-03 17:27:55.000000', '2026-12-03 17:27:29.000000', 'VNPAY', 420000.00, '2026-12-03 17:28:01.000000', 'SUCCESS', 'NCB', 'VNP15758224', 'ATM', '2026-12-03 17:42:29.000000', 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=42000000&vnp_Command=pay&vnp_CreateDate=20261203172729&vnp_CurrCode=VND&vnp_ExpireDate=20261203174229&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=Thanh+toan+booking+MEO-4b70c96c20484af1afb5&vnp_OrderType=other&vnp_ReturnUrl=http%3A%2F%2Flocalhost%3A5173%2Fpayment%2Fvnpay%2Freturn&vnp_TmnCode=VTDVVW0V&vnp_TxnRef=8784044ef5314f3281acd0c63ad82098&vnp_Version=2.1.0&vnp_SecureHash=b3e4f54037c5046a7aa1cedd28d3f89fed9abe82c31ab1cc69332e4bfb0454b069e6b7495a5c4d9292febc6f308af2ecb1b449b132bb6c874eadef7e23ebec65', '00', '15758224', '00', '8784044ef5314f3281acd0c63ad82098', 2),
(3, NULL, '2026-12-03 17:35:41.000000', '2026-12-03 17:35:41.000000', 'CASH', 330000.00, NULL, 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 3);

-- nguoidung
INSERT INTO `nguoidung` (`manguoidung`, `email`, `googleid`, `hoten`, `matkhau`, `ngaycapnhat`, `ngaytao`, `nhacungcap`, `sodienthoai`, `trangthai`, `vaitro`) VALUES
(1, 'truongm.vuu@gmail.com', NULL, 'Trương Minh Vũ', '$2a$10$IRPmrk7vepwIGFgrZqRWHOiobfYPfalbRrOzYvFMwv0MsaBi55bNK', '2026-12-03 15:20:15.000000', '2026-12-03 15:20:15.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(2, 'hangiahao2004@gmail.com', NULL, 'Hàn Gia Hào', '$2a$10$txeLvXewpLXo7HBt5cDS4OVfhVh6WsmvPNcyhHf1e3qwZC.ztYPl6', '2026-12-03 15:24:24.000000', '2026-12-03 15:24:24.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(3, '9tuankhoi6@gmail.com', NULL, 'Nguyễn Phạm Tuấn Khôi', '$2a$10$LTEGfUacK6ETGoessWbBSuESgoEqPBfHpTXVd4w0cyuNI/JJ1WM7G', '2026-12-03 15:24:47.000000', '2026-12-03 15:24:47.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(4, 'nmthuan645@gmail.com', NULL, 'Nguyễn Minh Thuận', '$2a$10$AP8ODJ0beTUyMospbjh8xup4RU/A580UYYewY6iW4WWcf6AhbbUka', '2026-12-03 15:25:08.000000', '2026-12-03 15:25:08.000000', 'LOCAL', NULL, 1, 'ADMIN'),
(5, 'khoanguyen22005@gmail.com', NULL, 'Khoa Nguyễn', '$2a$10$O2ZykyzcRSVaqBn39R8B8efn46wJTm6fpmEqUtDEjeFvC04hY9u6a', '2026-12-03 15:25:50.000000', '2026-12-03 15:25:50.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(6, 'nguyenminhthuan2005a@gmail.com', '114531679991957099270', 'Thuận Minh', NULL, '2026-12-03 15:26:25.000000', '2026-12-03 15:26:25.000000', 'GOOGLE', NULL, 1, 'CUSTOMER'),
(7, 'minhtamol2888@gmail.com', NULL, 'Tâm Minh', '$2a$10$lCCJsllfCY7zOibIathaxOL3Nws5HPrxSyh5VXJfPwhkyhBlZ8R/q', '2026-12-03 18:43:55.000000', '2026-12-03 15:27:03.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(8, 'hphat8244@gmail.com', NULL, 'Huy Phát', '$2a$10$GBGb95HRdvoZyp8reZxAneN6QEvI0j3MakTVvdKmd88QSM8vQrrk.', '2026-12-03 15:27:25.000000', '2026-12-03 15:27:25.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(9, 'kduy53450@gmail.com', NULL, 'Khánh Duy', '$2a$10$dA3so8EckYFF/gxlmnoSK.1f0i.ormeX44pmbnN6mAqcLKDEc/5eS', '2026-12-03 15:27:48.000000', '2026-12-03 15:27:48.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(10, 'huyyyyydd22@gmail.com', NULL, 'Huy Trúc', '$2a$10$jkC0gI2TtI8DlqOPT8vGQ.qbKjxNMzdeQiiULHRit4SrlToBnAf62', '2026-12-03 15:28:11.000000', '2026-12-03 15:28:11.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(11, 'gtho58089@gmail.com', NULL, 'Khánh Thơ', '$2a$10$FwL.7yB6htnw2Hy2CAroruAD2u4m.Gv2jKExJw5.mF9HBtEfgav4y', '2026-12-03 15:28:33.000000', '2026-12-03 15:28:33.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(12, 'ngocthanhpham5529@gmail.com', NULL, 'Ngọc Phạm', '$2a$10$AY2Q8utRaIUPFb8T2dEoz.7ZBq.9mGMW4EbutLBWSDq6sIGugszDy', '2026-12-03 15:28:50.000000', '2026-12-03 15:28:50.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(13, 'ttu817205@gmail.com', NULL, 'Trần Tú', '$2a$10$eLkjNnpXp0FvHkKX2tuqh.DZgXu.qM9geKmmIGb5xQzSmy.1bF7rC', '2026-12-03 15:29:09.000000', '2026-12-03 15:29:09.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(14, 'tchi66527@gmail.com', NULL, 'Chí Thiện', '$2a$10$VmkH.91JkyB7pYcPUbOWt.uqdxKhtPVcNLgDiarrh6nCJ5dOti0Qu', '2026-12-03 15:29:28.000000', '2026-12-03 15:29:28.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(15, 'an8089964@gmail.com', NULL, 'Ân Huỳnh', '$2a$10$6QWTHKvsrlRmT5Qzf15cHO4VN9zq7YGdg2HMYW.sN/nVXJEQvaCXe', '2026-12-03 15:29:48.000000', '2026-12-03 15:29:48.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(16, 'tut774175@gmail.com', NULL, 'Thái Tú', '$2a$10$omKq176/vYN.f0YfLqGGdefno9cWwEBQwnhriqwQQUkYJOK1OjTuq', '2026-12-03 15:30:06.000000', '2026-12-03 15:30:06.000000', 'LOCAL', NULL, 1, 'CUSTOMER'),
(17, 'vutruong2234a@gmail.com', NULL, 'Anh Vũ', '$2a$10$UtVitxK9SCpOBzX7A0v2/u9paFHgZMmAdNU60KPxL6WUs6pjvRGKi', '2026-12-03 16:43:07.000000', '2026-12-03 16:43:07.000000', 'LOCAL', NULL, 1, 'CUSTOMER');

-- dichvu
INSERT INTO `dichvu` (`madichvu`, `hinhanh`, `loaidichvu`, `mota`, `ngaycapnhat`, `ngaytao`, `ten`, `thoiluongphut`, `trangthai`) VALUES
(1, '/uploads/services/2fd5df1c-174b-462c-97b0-66c1143de508.jpg', 'SINGLE', 'Làm sạch da và lông bằng sữa tắm dành riêng cho chó hoặc mèo. Sấy khô và chải hoàn thiện, giúp bé sạch sẽ, thơm tho sau mỗi lần chăm sóc.', '2026-12-03 16:01:47.000000', '2026-12-03 16:01:47.000000', 'Tắm sạch và Sấy khô', 60, 1),
(2, '/uploads/services/e49c287a-eb67-4102-972e-e351bd1375b2.jpg', 'SINGLE', 'Cắt tỉa và chỉnh dáng bộ lông theo giống, tình trạng lông và mong muốn của chủ nuôi. Giúp diện mạo gọn gàng, thuận tiện chăm sóc hằng ngày. Không bao gồm tắm sấy.', '2026-12-03 16:06:44.000000', '2026-12-03 16:06:44.000000', 'Cắt tỉa lông tạo kiểu', 60, 1),
(3, '/uploads/services/f41e8e73-8ffb-449b-8669-ad02079c23ab.png', 'SINGLE', 'Chải bỏ lông rụng và gỡ các búi rối nhẹ bằng dụng cụ phù hợp. Giúp bộ lông thông thoáng, mềm mượt và dễ chăm sóc hơn. Không áp dụng cho lông bết rối nặng.', '2026-12-03 16:09:42.000000', '2026-12-03 16:09:42.000000', 'Chải lông và gỡ rối nhẹ', 30, 1),
(4, '/uploads/services/33101d26-5667-4f82-be1f-23c0fef876a3.jpg', 'SINGLE', 'Cắt ngắn và mài nhẵn đầu móng theo tình trạng thực tế. Giúp móng gọn gàng, giảm vướng víu khi bé đi lại và vui chơi.', '2026-12-03 16:10:12.000000', '2026-12-03 16:10:12.000000', 'Cắt và mài móng', 15, 1),
(5, '/uploads/services/a8f6c748-2197-4f0c-82fe-d4c38fffaa20.png', 'SINGLE', 'Làm sạch nhẹ nhàng vùng vành tai và phần tai ngoài bằng sản phẩm dành cho thú cưng. Dịch vụ chăm sóc vệ sinh thông thường, không bao gồm điều trị bệnh tai.', '2026-12-03 16:11:42.000000', '2026-12-03 16:11:42.000000', 'Vệ sinh tai ngoài', 15, 1),
(6, '/uploads/services/2950ed1d-e89c-4862-b823-bf408508eae9.png', 'SINGLE', 'Tỉa gọn lông quanh bàn chân, kẽ đệm chân và vùng vệ sinh. Giúp bé sạch sẽ, hạn chế bám bẩn và thuận tiện chăm sóc tại nhà.', '2026-12-03 16:14:00.000000', '2026-12-03 16:14:00.000000', 'Tỉa lông bàn chân và vùng vệ sinh', 30, 1),
(7, '/uploads/services/25ba44cd-c01a-4d43-b84d-55dd541e17ab.jpg', 'COMBO', 'Gói chăm sóc định kỳ gồm tắm sạch, sấy khô, cắt mài móng và vệ sinh tai ngoài. Phù hợp với các bé cần làm sạch và chăm sóc cơ bản trong một lần hẹn.', '2026-12-03 16:39:57.000000', '2026-12-03 16:39:57.000000', 'Combo Sạch thơm', 90, 1),
(8, '/uploads/services/841e0db5-c7bd-493e-a91f-26168c1b7732.png', 'COMBO', 'Kết hợp tắm sấy, chải lông gỡ rối nhẹ và tỉa gọn bàn chân, vùng vệ sinh. Giúp bộ lông sạch thoáng và dễ chăm sóc hằng ngày.', '2026-12-03 16:40:52.000000', '2026-12-03 16:40:52.000000', 'Combo Gọn gàng', 120, 1),
(9, '/uploads/services/a9cefd82-9fbf-46e4-9e45-713d6d1e85a0.jpg', 'COMBO', 'Gói làm đẹp gồm tắm sấy, chải lông gỡ rối nhẹ, cắt tỉa tạo kiểu, chăm sóc móng, vệ sinh tai ngoài và tỉa vùng vệ sinh. Phù hợp khi bé cần chăm sóc toàn diện.', '2026-12-03 16:41:23.000000', '2026-12-03 16:41:23.000000', 'Combo Làm đẹp toàn diện', 210, 1);

-- giadichvu
INSERT INTO `giadichvu` (`magiadichvu`, `cannangden`, `cannangtu`, `gia`, `loaithucung`, `madichvu`) VALUES
(1, 5.00, 0.00, 120000.00, 'DOG', 1),
(2, 10.00, 5.00, 170000.00, 'DOG', 1),
(3, 30.00, 10.00, 250000.00, 'DOG', 1),
(4, 5.00, 0.00, 150000.00, 'CAT', 1),
(5, 10.00, 5.00, 200000.00, 'CAT', 1),
(6, 30.00, 10.00, 290000.00, 'CAT', 1),
(7, 5.00, 0.00, 180000.00, 'DOG', 2),
(8, 10.00, 5.00, 250000.00, 'DOG', 2),
(9, 30.00, 10.00, 350000.00, 'DOG', 2),
(10, 5.00, 0.00, 220000.00, 'CAT', 2),
(11, 10.00, 5.00, 290000.00, 'CAT', 2),
(12, 30.00, 10.00, 390000.00, 'CAT', 2),
(13, 5.00, 0.00, 60000.00, 'DOG', 3),
(14, 10.00, 5.00, 90000.00, 'DOG', 3),
(15, 30.00, 10.00, 140000.00, 'DOG', 3),
(16, 5.00, 0.00, 80000.00, 'CAT', 3),
(17, 10.00, 5.00, 110000.00, 'CAT', 3),
(18, 30.00, 10.00, 160000.00, 'CAT', 3),
(19, 5.00, 0.00, 30000.00, 'DOG', 4),
(20, 10.00, 5.00, 40000.00, 'DOG', 4),
(21, 30.00, 10.00, 50000.00, 'DOG', 4),
(22, 5.00, 0.00, 40000.00, 'CAT', 4),
(23, 10.00, 5.00, 50000.00, 'CAT', 4),
(24, 30.00, 10.00, 60000.00, 'CAT', 4),
(25, 5.00, 0.00, 30000.00, 'DOG', 5),
(26, 10.00, 5.00, 40000.00, 'DOG', 5),
(27, 30.00, 10.00, 50000.00, 'DOG', 5),
(28, 5.00, 0.00, 40000.00, 'CAT', 5),
(29, 10.00, 5.00, 50000.00, 'CAT', 5),
(30, 30.00, 10.00, 60000.00, 'CAT', 5),
(31, 5.00, 0.00, 60000.00, 'DOG', 6),
(32, 10.00, 5.00, 80000.00, 'DOG', 6),
(33, 30.00, 10.00, 120000.00, 'DOG', 6),
(34, 5.00, 0.00, 70000.00, 'CAT', 6),
(35, 10.00, 5.00, 90000.00, 'CAT', 6),
(36, 30.00, 10.00, 130000.00, 'CAT', 6),
(37, 5.00, 0.00, 160000.00, 'DOG', 7),
(38, 10.00, 5.00, 220000.00, 'DOG', 7),
(39, 30.00, 10.00, 310000.00, 'DOG', 7),
(40, 5.00, 0.00, 210000.00, 'DOG', 8),
(41, 10.00, 5.00, 300000.00, 'DOG', 8),
(42, 30.00, 10.00, 450000.00, 'DOG', 8),
(43, 5.00, 0.00, 420000.00, 'DOG', 9),
(44, 10.00, 5.00, 590000.00, 'DOG', 9),
(45, 30.00, 10.00, 850000.00, 'DOG', 9),
(46, 5.00, 0.00, 200000.00, 'CAT', 7),
(47, 10.00, 5.00, 260000.00, 'CAT', 7),
(48, 30.00, 10.00, 360000.00, 'CAT', 7),
(49, 5.00, 0.00, 270000.00, 'CAT', 8),
(50, 10.00, 5.00, 350000.00, 'CAT', 8),
(51, 30.00, 10.00, 510000.00, 'CAT', 8),
(52, 5.00, 0.00, 530000.00, 'CAT', 9),
(53, 10.00, 5.00, 700000.00, 'CAT', 9),
(54, 30.00, 10.00, 970000.00, 'CAT', 9);

-- chitietcombo
INSERT INTO `chitietcombo` (`macombo`, `madichvucon`) VALUES
(7, 1),
(7, 4),
(7, 5),
(8, 1),
(8, 3),
(8, 6),
(9, 1),
(9, 2),
(9, 3),
(9, 4),
(9, 5),
(9, 6);

-- thucung
INSERT INTO `thucung` (`mathucung`, `cannang`, `giong`, `hinhanh`, `loaithucung`, `ngaycapnhat`, `ngaytao`, `tenthucung`, `trangthai`, `manguoidung`) VALUES
(1, 4.00, 'Mèo Anh lông ngắn', '/uploads/pets/03825b87-b064-49e4-8c34-1153453c3f0f.png', 'CAT', '2026-12-03 17:07:58.000000', '2026-12-03 17:07:58.000000', 'Mimi', 1, 17),
(2, 22.00, 'Husky', '/uploads/pets/001bf9b0-e3df-42fd-b043-b23e34652fc4.jpg', 'DOG', '2026-12-03 17:08:29.000000', '2026-12-03 17:08:29.000000', 'Lu', 1, 17),
(3, 4.50, 'poodle', '/uploads/pets/bd1e64bb-48e6-4d1a-ba79-8cb567a223db.png', 'DOG', '2026-12-03 17:10:52.000000', '2026-12-03 17:10:52.000000', 'Mít', 1, 6),
(4, 3.00, NULL, '/uploads/pets/a09a9a67-1125-4226-86e9-0bd55eb367c9.jpg', 'CAT', '2026-12-03 17:11:27.000000', '2026-12-03 17:11:27.000000', 'Mướp', 1, 6),
(5, 7.00, 'chó cỏ', NULL, 'DOG', '2026-12-03 17:35:22.000000', '2026-12-03 17:35:22.000000', 'Mực', 1, 7);

-- datlich
INSERT INTO `datlich` (`madatlich`, `cannangthucung`, `codedatlich`, `emaillienhe`, `ghichu`, `giobatdau`, `gioketthuc`, `hanthanhtoan`, `loaithucung`, `lydohuy`, `ngaycapnhat`, `ngayhen`, `ngaytao`, `sdtlienhe`, `tenlienhe`, `tenthucung`, `tongtien`, `trangthaidatlich`, `trangthaithanhtoan`, `manguoidung`, `manhanvien`, `mathucung`) VALUES
(1, 4.00, 'MEO-8569ba3af1234c6586f2', 'vutruong2234a@gmail.com', 'Bé hơi nhát', '08:00:00.000000', '08:30:00.000000', NULL, 'CAT', NULL, '2026-12-03 19:16:44.000000', '2026-12-04', '2026-12-03 17:25:44.000000', '', 'Anh Vũ', 'Mimi', 80000.00, 'CONFIRMED', 'UNPAID', 17, 4, 1),
(2, 4.50, 'MEO-4b70c96c20484af1afb5', 'nguyenminhthuan2005a@gmail.com', '', '11:00:00.000000', '14:30:00.000000', '2026-12-03 17:42:29.000000', 'DOG', NULL, '2026-12-03 19:21:34.000000', '2026-12-05', '2026-12-03 17:27:29.000000', '', 'Thuận Minh', 'Mít', 420000.00, 'COMPLETED', 'PAID', 6, 2, 3),
(3, 7.00, 'MEO-4cf6adc4853c4afbaf66', 'minhtamol2888@gmail.com', '', '09:00:00.000000', '10:30:00.000000', NULL, 'DOG', NULL, '2026-12-03 17:35:41.000000', '2026-12-06', '2026-12-03 17:35:41.000000', '', 'Tâm Minh', 'Mực', 330000.00, 'PENDING', 'UNPAID', 7, 3, 5),
(4, 7.00, 'MEO-ede766f118b7453d8158', 'minhtamol2888@gmail.com', '', '14:00:00.000000', '15:30:00.000000', NULL, 'DOG', NULL, '2026-12-03 19:20:31.000000', '2026-12-05', '2026-12-03 18:45:13.000000', '', 'Tâm Minh', 'Mực', 220000.00, 'COMPLETED', 'PAID', 7, 4, 5),
(5, 3.00, 'MEO-1c39f4b775c34f969035', 'nguyenminhthuan2005a@gmail.com', '', '16:00:00.000000', '16:30:00.000000', '2026-12-03 19:00:43.000000', 'CAT', NULL, '2026-12-03 18:46:25.000000', '2026-12-08', '2026-12-03 18:45:43.000000', '', 'Thuận Minh', 'Mướp', 70000.00, 'PENDING', 'PAID', 6, 3, 4),
(6, 22.00, 'MEO-7a222c96b6364db5a175', 'vutruong2234a@gmail.com', '', '16:00:00.000000', '16:45:00.000000', NULL, 'DOG', NULL, '2026-12-03 19:23:50.000000', '2026-12-06', '2026-12-03 19:23:15.000000', '', 'Anh Vũ', 'Lu', 170000.00, 'COMPLETED', 'PAID', 17, 1, 2);

-- chitietdatlich
INSERT INTO `chitietdatlich` (`id`, `dahuy`, `gia`, `tendichvu`, `thoiluongphut`, `madatlich`, `madichvu`) VALUES
(1, 0, 80000.00, 'Chải lông và gỡ rối nhẹ', 30, 1, 3),
(2, 0, 420000.00, 'Combo Làm đẹp toàn diện', 210, 2, 9),
(3, 0, 250000.00, 'Cắt tỉa lông tạo kiểu', 60, 3, 2),
(4, 0, 80000.00, 'Tỉa lông bàn chân và vùng vệ sinh', 30, 3, 6),
(5, 0, 220000.00, 'Combo Sạch thơm', 90, 4, 7),
(6, 0, 70000.00, 'Tỉa lông bàn chân và vùng vệ sinh', 30, 5, 6),
(7, 0, 50000.00, 'Cắt và mài móng', 15, 6, 4),
(8, 0, 120000.00, 'Tỉa lông bàn chân và vùng vệ sinh', 30, 6, 6);

-- thanhtoan
INSERT INTO `thanhtoan` (`mathanhtoan`, `message`, `ngaycapnhat`, `ngaytao`, `phuongthuc`, `sotien`, `thoigianthanhtoan`, `trangthai`, `vnp_bank_code`, `vnp_bank_tran_no`, `vnp_card_type`, `vnp_expires_at`, `vnp_payment_url`, `vnp_response_code`, `vnp_transaction_no`, `vnp_transaction_status`, `vnp_txn_ref`, `madatlich`) VALUES
(1, NULL, '2026-12-03 17:25:44.000000', '2026-12-03 17:25:44.000000', 'CASH', 80000.00, NULL, 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1),
(2, 'Payment successful', '2026-12-03 17:27:55.000000', '2026-12-03 17:27:29.000000', 'VNPAY', 420000.00, '2026-12-03 17:28:01.000000', 'SUCCESS', 'NCB', 'VNP15758224', 'ATM', '2026-12-03 17:42:29.000000', 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=42000000&vnp_Command=pay&vnp_CreateDate=20261203172729&vnp_CurrCode=VND&vnp_ExpireDate=20261203174229&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=Thanh+toan+booking+MEO-4b70c96c20484af1afb5&vnp_OrderType=other&vnp_ReturnUrl=http%3A%2F%2Flocalhost%3A5173%2Fpayment%2Fvnpay%2Freturn&vnp_TmnCode=VTDVVW0V&vnp_TxnRef=8784044ef5314f3281acd0c63ad82098&vnp_Version=2.1.0&vnp_SecureHash=b3e4f54037c5046a7aa1cedd28d3f89fed9abe82c31ab1cc69332e4bfb0454b069e6b7495a5c4d9292febc6f308af2ecb1b449b132bb6c874eadef7e23ebec65', '00', '15758224', '00', '8784044ef5314f3281acd0c63ad82098', 2),
(3, NULL, '2026-12-03 17:35:41.000000', '2026-12-03 17:35:41.000000', 'CASH', 330000.00, NULL, 'PENDING', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 3),
(4, NULL, '2026-12-03 19:17:46.000000', '2026-12-03 18:45:13.000000', 'CASH', 220000.00, '2026-12-03 19:17:46.000000', 'SUCCESS', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 4),
(5, 'Payment successful', '2026-12-03 18:46:25.000000', '2026-12-03 18:45:44.000000', 'VNPAY', 70000.00, '2026-12-03 18:46:32.000000', 'SUCCESS', 'NCB', 'VNP15758290', 'ATM', '2026-12-03 19:00:43.000000', 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?vnp_Amount=7000000&vnp_Command=pay&vnp_CreateDate=20261203184544&vnp_CurrCode=VND&vnp_ExpireDate=20261203190043&vnp_IpAddr=127.0.0.1&vnp_Locale=vn&vnp_OrderInfo=Thanh+toan+booking+MEO-1c39f4b775c34f969035&vnp_OrderType=other&vnp_ReturnUrl=http%3A%2F%2Flocalhost%3A5173%2Fpayment%2Fvnpay%2Freturn&vnp_TmnCode=VTDVVW0V&vnp_TxnRef=4391abc76d2a4c6996cea722c3d8785c&vnp_Version=2.1.0&vnp_SecureHash=a6e3cee8a99c312af3aa7f8aead93ad385f02ea5ae875a3863bc8d377b8b2f14dbb4107b87ee6c8e79c3294b7a826fd1333cc1a4f2a3bd85a16e9176bc69aab1', '00', '15758290', '00', '4391abc76d2a4c6996cea722c3d8785c', 5),
(6, NULL, '2026-12-03 19:23:44.000000', '2026-12-03 19:23:15.000000', 'CASH', 170000.00, '2026-12-03 19:23:44.000000', 'SUCCESS', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 6);

-- danhgia
INSERT INTO `danhgia` (`madanhgia`, `binhluan`, `is_hidden`, `ngaycapnhat`, `ngaytao`, `sosao`, `madatlich`) VALUES
(1, 'Tôi rất hài lòng với dịch vụ, thái độ nhân viên niềm nở', 0, '2026-12-03 19:21:12.000000', '2026-12-03 19:21:12.000000', 5, 4),
(2, 'Dịch vụ ok, chắc chắn sẽ quay lại spa này trong tương lai', 0, '2026-12-03 19:22:33.000000', '2026-12-03 19:22:33.000000', 5, 2),
(3, 'Tôi thích trang thiết bị tại đây và thái độ phục vụ của nhân viên cũng như những dịch vụ cung cấp, xứng đáng 5sao đánh giá', 0, '2026-12-03 19:24:53.000000', '2026-12-03 19:24:53.000000', 4, 6);
