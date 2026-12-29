# Một Cánh Én

Game nhập vai 3D giải cứu Trái Đất. Bạn tỉnh dậy một mình trên một con tàu, cách nhà 612 lần khoảng cách từ Trái Đất tới Mặt Trời, và không nhớ vì sao. Một hố đen đang bay về phía Hệ Mặt Trời. Vũ khí duy nhất của bạn là vật lý.

**[Chơi ngay](https://nguyenthienhieu71.github.io/mot-canh-en/)** · Máy tính và điện thoại · Tiếng Việt và English · Tự lưu

![Bờ biển thủy tinh bên một hố đen khổng lồ](docs/1.jpg)

## Có gì trong game

- **Năm chương, ba thế giới** để đi lại tự do: con tàu hình vành tự quay, một hành tinh không có mặt trời, và một bờ biển nơi một giờ bằng tám năm ở nhà.
- **Hai người bạn đồng hành:** Cò, máy tính của tàu, và Đóm, một sinh vật nói chuyện bằng màu sắc và đang giấu bạn một điều.
- **Én, em gái bạn,** lớn dần lên qua từng lá thư. Góc màn hình luôn hiện tuổi của hai người.
- **Nhập vai:** chọn quá khứ, lên cấp, bốn chỉ số, 14 định luật để học. Lời bạn nói và những gì bạn làm dọc đường đổi cách câu chuyện khép lại. Có hai kết thúc.
- **Trận đấu là tai nạn vũ trụ,** không phải quái vật. Đọc dấu hiệu, rồi chọn định luật hợp với nó. Đám cháy cần oxy, nên hãy cắt oxy.
- **Sáu câu đố** dùng công thức thật: trọng lực nhân tạo, chuyển quỹ đạo, định vị bằng sao xung, cú giật của hai hố đen…
- **Sổ tay 38 khái niệm** về vũ trụ. Mỗi mục ghi rõ là đã kiểm chứng, lý thuyết, giả thuyết hay hư cấu.

![Bên trong con tàu hình vành](docs/2.jpg)
![Chống lại cái lạnh âm 230 độ](docs/3.jpg)

## Vật lý thật ở đâu

- Lữ Khách nặng bằng 10 Sao Mộc nên chân trời sự kiện có bán kính 28 m. Nó bay 100 km/s, nên 29 năm nữa mới tới nơi thì đang cách Mặt Trời 612 AU, và thư từ nhà đi mất ba ngày rưỡi.
- Vành tàu bán kính 24 m phải quay khoảng 6 vòng mỗi phút để có trọng lực như Trái Đất. Viên bi thả trong đó rơi lệch đúng theo hiệu ứng Coriolis.
- Lời giải cuối dựa trên một dự đoán của thuyết tương đối rộng: hai hố đen lệch cỡ khi sáp nhập phát sóng hấp dẫn không đều, nên hố đen mới bị giật lùi. Game dùng công thức gần đúng của Fitchett, mạnh nhất khoảng 175 km/s.
- Bầu trời quanh các hố đen được bẻ cong bằng tính toán trên card đồ họa, không dùng ảnh.

## Chỗ nào chưa thật

- Chưa ai thấy hố đen nguyên thủy, lỗ sâu, hay người ngủ đông nhiều năm. Đóm và Cổng là hư cấu.
- Lữ Khách và Hạt Mầm được vẽ to hơn thật rất nhiều để bạn nhìn thấy được.
- Để một giờ bằng tám năm, hành tinh phải ở cực sát một hố đen khổng lồ quay gần tốc độ tối đa. Hố đen trên trời trong game được vẽ như loại không quay.
- Công thức cú giật chỉ đúng cho hai hố đen không quay. Đường bay sau cú giật được tính là đường thẳng.
- Trận đấu là trò chơi: các con số sức và nguy hiểm không phải đại lượng vật lý.

Mô típ được gợi cảm hứng từ *Interstellar* và *Project Hail Mary*. Cốt truyện, nhân vật, hình ảnh và âm thanh trong game là của riêng dự án này.

## Mã nguồn

| Tệp | Việc |
|---|---|
| `src/story.ts` | Toàn bộ cốt truyện, tách khỏi phần hiển thị |
| `src/battle.ts` | Định luật, tai nạn, luật trận đấu |
| `src/physics.ts` | Công thức, đơn vị SI |
| `src/codex.ts` | Sổ tay khái niệm |
| `src/puzzles.ts` | Sáu câu đố |
| `src/world.ts`, `models.ts`, `sky.ts` | Thế giới 3D, nhân vật, bầu trời |
| `src/sound.ts` | Nhạc và tiếng động, tạo ngay trong trình duyệt |

Test chơi truyện từ đầu tới cuối 120 lần với lựa chọn ngẫu nhiên để chắc rằng không có ngõ cụt, và đo rằng người đọc dấu hiệu thắng nhiều hơn hẳn người bấm bừa.

## Chạy trên máy

```bash
npm install
npm run dev      # mở http://localhost:5173
npm test
npm run build    # ra thư mục dist, chỉ gồm tệp tĩnh
```

Cần Node 22.18 trở lên. Mỗi lần đẩy lên `main`, GitHub Actions chạy test, build rồi đưa lên GitHub Pages. Thêm `?skip=gate` (hoặc tên cảnh khác trong `src/story.ts`) vào địa chỉ để nhảy thẳng tới một cảnh khi thử.

Dùng [three.js](https://threejs.org) (MIT). Phông chữ Anybody và Be Vietnam Pro theo giấy phép SIL Open Font License. Mã nguồn theo giấy phép [MIT](LICENSE).
