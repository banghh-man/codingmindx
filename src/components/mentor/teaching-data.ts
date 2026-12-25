export type PracticeAnswer = {
  title: string;
  task: string;
  solution: string;
  expected: string;
  test: string;
};
export const extraAnswers: Record<string, PracticeAnswer[]> = {
  ketnoi: [
    {
      title: "Đổi hai biểu tượng",
      task: "Đổi chức năng của nút A và B.",
      solution:
        "Trong hai sự kiện riêng: A hiển thị Happy, B hiển thị Heart. Với Scratch, đổi tên phông nền tương ứng.",
      expected: "A hiện mặt cười, B hiện trái tim.",
      test: "Nhấn A → B → A; không cần giữ nút.",
    },
    {
      title: "Xóa màn hình bằng A+B",
      task: "Giữ hai sự kiện A, B và bổ sung A+B.",
      solution:
        "Tạo sự kiện input.onButtonPressed(Button.AB), gọi basic.clearScreen(). Trong Scratch, thêm trạng thái phông nền trống.",
      expected: "A/B đổi hình; A+B làm trống màn hình.",
      test: "Bấm A, A+B, B. Kiểm tra màn hình trống ở bước giữa.",
    },
    {
      title: "Bảng chữ A và B",
      task: "Dùng LED hiển thị chữ tương ứng với nút vừa bấm.",
      solution:
        'Tạo hai sự kiện nút. A gọi showString("A"), B gọi showString("B").',
      expected: "Mỗi nút hiện đúng chữ của mình.",
      test: "Nhấn A, B, B, A, chờ mỗi chữ hiện xong.",
    },
    {
      title: "Vẽ chữ cái trên lưới LED",
      task: "Tự thiết kế chữ cái đầu tên mình trên lưới 5 × 5.",
      solution:
        "Dùng khối show leds, bật các ô tạo nét chữ. Gắn hình vào nút A; B hiển thị một chữ khác.",
      expected: "Hai hình riêng biệt, rõ nét và không bị đảo chiều.",
      test: "Nhờ bạn đoán hai chữ trước khi nói đáp án.",
    },
    {
      title: "Đổi mức sáng",
      task: "Hiển thị cùng một hình ở mức sáng thấp và cao.",
      solution:
        "A đặt độ sáng 40 rồi hiện hình; B đặt độ sáng 200 rồi hiện lại cùng hình.",
      expected: "Hình giữ nguyên, độ sáng thay đổi.",
      test: "Nhấn A rồi B và so sự khác biệt trong MakeCode hoặc trên bo.",
    },
    {
      title: "Điều khiển nhân vật lên xuống",
      task: "Dùng hai nút điều khiển nhân vật Scratch theo trục dọc.",
      solution:
        "Trong Scratch, nút A tăng y 20, nút B giảm y 20. Cờ xanh đưa nhân vật về tâm sân khấu. Có thể dùng phím A/B để thử trước.",
      expected:
        "A đi lên, B đi xuống; hai lần A và hai lần B đưa nhân vật về giữa.",
      test: "Chạy từ tâm, thử A, A, B, B và đối chiếu tọa độ y.",
    },
  ],
  den: [
    {
      title: "Thay đổi thời gian đèn",
      task: "Đặt xanh 5 giây, vàng 2 giây, đỏ 5 giây.",
      solution:
        "Giữ hàm bật ba chân như mã mẫu. Chỉ thay pause thành 5000, 2000, 5000 ms theo từng pha.",
      expected: "Một chu kỳ 12 giây; mỗi pha chỉ một đèn sáng.",
      test: "Dùng đồng hồ, quan sát ít nhất hai chu kỳ.",
    },
    {
      title: "Chớp đèn vàng",
      task: "Cho đèn vàng chớp ba lần trước khi chuyển sang đỏ.",
      solution:
        "Sau pha xanh, lặp 3 lần: tắt đỏ/xanh, bật vàng 500 ms; tắt vàng 500 ms. Kết thúc vòng lặp mới bật đỏ.",
      expected: "Ba lần chớp vàng trong 3 giây rồi chuyển đỏ.",
      test: "Đếm đủ ba lần sáng; đỏ và xanh không sáng đồng thời.",
    },
    {
      title: "Khởi động với đèn đỏ",
      task: "Mỗi lần chạy lại, đèn đỏ sáng trước trong 2 giây rồi mới bắt đầu chu kỳ.",
      solution:
        "Trong khi bắt đầu, đặt xanh P0 và vàng P1 bằng 0, đỏ P2 bằng 1. Chờ 2000 ms rồi chạy chu kỳ mẫu.",
      expected: "Lần khởi động đầu tiên luôn có một pha đỏ riêng.",
      test: "Khởi động lại ba lần, kiểm tra đỏ sáng trước và hai đèn khác tắt.",
    },
    {
      title: "Hai nhịp báo dừng",
      task: "Đèn đỏ nháy hai nhịp sau pha vàng rồi giữ sáng.",
      solution:
        "Tắt xanh/vàng, lặp 2 lần: đỏ sáng 300 ms rồi tắt 300 ms. Sau đó bật đỏ trong 4 giây.",
      expected: "Đỏ chớp hai lần rồi sáng liên tục; xanh/vàng vẫn tắt.",
      test: "Đếm nhịp trong hai chu kỳ, kiểm tra không có hai màu sáng đồng thời.",
    },
    {
      title: "Đếm chu kỳ đèn",
      task: "Ghi số chu kỳ đỏ–xanh–vàng đã hoàn thành.",
      solution:
        "Khởi tạo biến chuKy = 0; tăng 1 sau khi ba pha đã chạy xong. Nút A hiện chuKy trên LED micro:bit.",
      expected: "Mỗi vòng hoàn thành tăng chính xác một đơn vị.",
      test: "Đợi hai chu kỳ đầy đủ rồi bấm A, kết quả là 2.",
    },
    {
      title: "Yêu cầu dừng theo nút A",
      task: "Cho phép yêu cầu giữ đèn đỏ đến khi bấm B.",
      solution:
        "A đặt biến yeuCauDung = true, B đặt false. Kiểm tra biến sau pha vàng; nếu true thì giữ đỏ và lặp chờ 100 ms đến khi false mới tiếp tục xanh.",
      expected: "Chu kỳ chuyển sang đỏ rồi giữ đỏ; B cho phép chu kỳ tiếp tục.",
      test: "Nhấn A trong pha xanh, chờ đến đỏ, giữ thêm 3 giây rồi nhấn B.",
    },
  ],
  mua: [
    {
      title: "Ghi nhận trạng thái khô và ướt",
      task: "So sánh tín hiệu trong hai trạng thái.",
      solution:
        "Đọc digitalReadPin(P0), ghi giá trị lúc khô, nhỏ 1–2 giọt lên tấm dò, ghi giá trị mới. Dựa vào giá trị đo được để viết if/else.",
      expected:
        "Phân biệt hai trạng thái sau khi giáo viên chỉnh ngưỡng; không giả định cố định 0 là ướt.",
      test: "Thử khô → ướt → lau khô, chỉ làm ướt tấm dò lớn.",
    },
    {
      title: "Biểu tượng báo mưa",
      task: "Đổi số 0/1 thành hai biểu tượng.",
      solution:
        "Giữ phép đọc P0. So sánh với giá trị ướt đã quan sát; đúng thì hiện Umbrella, còn lại hiện Happy.",
      expected: "Biểu tượng đổi đúng theo trạng thái đã hiệu chỉnh.",
      test: "Thử ít nhất hai lần khô/ướt và ghi kết quả.",
    },
    {
      title: "Xác nhận mưa bằng ba lần đọc",
      task: "Giảm phản hồi nhầm khi tín hiệu chỉ đổi trong chốc lát.",
      solution:
        "Đọc P0 mỗi 200 ms, tăng đếm nếu giá trị bằng mức ướt đã hiệu chỉnh; đặt đếm = 0 nếu khô. Hiện ô báo mưa khi đếm đạt ít nhất 3.",
      expected:
        "Một mẫu ướt lẻ không kích hoạt báo mưa; ba mẫu liên tiếp thì có.",
      test: "Thử chuỗi khô–ướt–khô rồi ướt–ướt–ướt trong mô phỏng.",
    },
    {
      title: "Đo thời gian tấm dò ướt",
      task: "Hiện số giây của lần ướt gần nhất.",
      solution:
        "Khi chuyển từ khô sang ướt lưu runningTime(); khi chuyển về khô, lấy thời gian mới trừ mốc rồi chia 1000. A hiện số giây đã làm tròn.",
      expected: "Kết quả gần với thời gian giữ trạng thái ướt.",
      test: "Dùng dữ liệu mô phỏng giữ ướt 3 giây rồi khô; kết quả gần 3.",
    },
    {
      title: "Cảnh báo mưa có xác nhận",
      task: "Giữ biểu tượng cảnh báo sau khi phát hiện mưa cho tới lúc xác nhận.",
      solution:
        "Đặt biến canhBao = true khi đọc mức ướt. Chỉ cho A xóa canhBao nếu tấm dò đã trở về khô.",
      expected: "Lau khô chưa tự xóa biểu tượng; bấm A sau khi khô mới xóa.",
      test: "Thử ướt → bấm A → khô → bấm A; chỉ thao tác cuối xóa cảnh báo.",
    },
    {
      title: "Nhật ký số trận mưa",
      task: "Đếm số lần chuyển từ khô sang ướt, không đếm liên tục trong một trận.",
      solution:
        "Lưu wetBefore và wetNow từ mức ướt đã hiệu chỉnh; chỉ cộng 1 khi wetBefore là false và wetNow là true; cập nhật wetBefore. A hiện số lần, B đặt lại.",
      expected: "Ba đợt ướt riêng biệt cho kết quả 3.",
      test: "Mô phỏng khô–ướt–khô ba lần, kiểm tra A hiện 3 và B đặt lại 0.",
    },
  ],
  hongngoai: [
    {
      title: "Bảng hai trạng thái IR",
      task: "Ghi tín hiệu khi không có và có nguồn IR thử.",
      solution:
        "Đọc P0; giáo viên thử nguồn IR phù hợp và chỉnh ngưỡng. Ghi cặp giá trị, rồi dùng if/else để chọn biểu tượng.",
      expected:
        "Hai phản hồi khác nhau khi đầu vào thay đổi; không coi mọi remote là nguồn thử tương đương.",
      test: "Thử không tín hiệu → có tín hiệu → không tín hiệu. Không dùng lửa.",
    },
    {
      title: "Đếm lần tín hiệu xuất hiện",
      task: "Mỗi lần tín hiệu chuyển sang trạng thái phát hiện thì tăng bộ đếm.",
      solution:
        "Lưu giá trị trước và hiện tại. Chỉ tăng đếm khi trước khác trạng thái phát hiện và hiện tại bằng trạng thái phát hiện. Cập nhật giá trị trước ở cuối vòng lặp.",
      expected:
        "Giữ tín hiệu không làm tăng liên tục; bỏ tín hiệu rồi kích lại sẽ tăng một lần.",
      test: "Kích hoạt ba lượt, có khoảng nghỉ; bộ đếm tăng ba.",
    },
    {
      title: "Đọc tín hiệu theo yêu cầu",
      task: "Hiện giá trị P0 tại thời điểm bấm nút A.",
      solution:
        "Tạo sự kiện A đọc digitalReadPin(P0), hiện 0 hoặc 1. Nút B xóa LED. Đối chiếu mức phát hiện theo số đo giáo viên đã ghi.",
      expected: "A hiện giá trị hiện tại, B làm trống màn hình.",
      test: "Thử hai trạng thái đầu vào bằng mô phỏng hoặc nguồn IR phù hợp do giáo viên chuẩn bị.",
    },
    {
      title: "Phát hiện tín hiệu kéo dài",
      task: "Chỉ báo nếu trạng thái phát hiện ổn định từ 2 giây trở lên.",
      solution:
        "Ghi thời điểm bắt đầu khi tín hiệu vào trạng thái phát hiện, lấy runningTime() trừ thời điểm đó. Nếu mất tín hiệu, đặt lại mốc.",
      expected:
        "Tín hiệu ngắn không báo; tín hiệu giữ đủ 2 giây thì hiện dấu tích.",
      test: "Mô phỏng một tín hiệu 0,5 giây rồi một tín hiệu 3 giây.",
    },
    {
      title: "Tạm dừng theo dõi IR",
      task: "Nút A bật/tắt theo dõi cảm biến mà không sửa dây.",
      solution:
        "Tạo biến dangTheoDoi mặc định true. A đảo giá trị biến. Chỉ đọc và hiện phản hồi P0 khi true; khi false hiện dấu gạch ngang.",
      expected:
        "Thay đổi đầu vào khi tạm dừng không đổi phản hồi; bật lại thì cập nhật.",
      test: "Thử A, đổi tín hiệu, A, đổi tín hiệu lần nữa.",
    },
    {
      title: "Ghi nhớ tín hiệu ngắn",
      task: "Giữ một dấu đã phát hiện kể cả khi đầu vào trở về bình thường.",
      solution:
        "Nếu P0 bằng mức phát hiện đã đo, đặt daPhatHien = true. Hiện dấu tích khi biến true; A đặt lại biến khi không còn tín hiệu.",
      expected: "Sau một xung ngắn, dấu tích vẫn còn đến khi xác nhận.",
      test: "Mô phỏng một tín hiệu rồi bỏ tín hiệu, kiểm tra dấu tích còn và A xóa.",
    },
  ],
  sieum: [
    {
      title: "Đối chiếu với thước",
      task: "Đo ở 10, 20, 30 cm.",
      solution:
        "Dùng mạch chia áp đã được giáo viên kiểm tra. Lấy độ rộng xung Echo, chia 58 và làm tròn. Nếu không có xung hợp lệ, hiển thị dấu hỏi.",
      expected:
        "Giá trị tăng khi đưa bìa ra xa, gần các mốc thước; không có xung không hiển thị như 0 cm.",
      test: "Ghi ba cặp khoảng cách thực/đo; giáo viên đánh giá sai lệch theo thiết bị.",
    },
    {
      title: "Cảnh báo ở gần",
      task: "Báo khi vật cách dưới 15 cm.",
      solution:
        "Chỉ so ngưỡng sau khi xác nhận xung hợp lệ. Nếu khoảng cách < 15 thì hiện cảnh báo, ngược lại hiện dấu kiểm. Giữ nhánh lỗi riêng.",
      expected:
        "Vật ở 10 cm có cảnh báo, ở 20 cm không cảnh báo; mất xung hiện trạng thái chưa đo được.",
      test: "Thử 10 cm, 20 cm rồi bỏ vật. Giáo viên kiểm tra mức Echo trước khi cấp nguồn.",
    },
    {
      title: "Đo khoảng cách trung bình",
      task: "Hiện trung bình của ba phép đo hợp lệ.",
      solution:
        "Dùng phép đo có sẵn, chỉ cộng các mẫu hợp lệ vào tong và tăng dem. Khi dem = 3, hiện tong/3 đã làm tròn rồi đặt lại. Mất xung hiện dấu hỏi.",
      expected: "Ba số đo hợp lệ 19, 20, 21 cm cho trung bình 20 cm.",
      test: "Thử dữ liệu 19, 20, 21 và xen một mẫu lỗi; mẫu lỗi không tính là 0.",
    },
    {
      title: "Ghi khoảng cách nhỏ nhất",
      task: "Tìm vật từng xuất hiện gần nhất kể từ lúc bắt đầu.",
      solution:
        "Lưu giá trị hợp lệ đầu tiên làm nhỏ nhất. Cập nhật khi khoảng cách mới nhỏ hơn. A hiện giá trị đã lưu, B bắt đầu ghi lại.",
      expected: "Chuỗi 35, 16, 24 cm lưu 16 cm.",
      test: "Đổi lần lượt ba khoảng cách, bấm A rồi B và thử từ mốc mới.",
    },
    {
      title: "Vùng chuyển tiếp ổn định",
      task: "Giữ cảnh báo ổn định khi khoảng cách dao động sát ngưỡng.",
      solution:
        "Nếu số đo hợp lệ ≤ 12 cm thì bật cảnh báo; nếu ≥ 18 cm thì tắt; ở giữa giữ trạng thái trước. Mẫu lỗi hiện dấu hỏi.",
      expected: "Cảnh báo bật ở 12, giữ khi 15, tắt ở 18 cm.",
      test: "Thử 20 → 12 → 15 → 17 → 18 cm và quan sát LED.",
    },
    {
      title: "Đếm vật đi qua",
      task: "Tăng bộ đếm một lần khi vật tiến vào vùng dưới 10 cm.",
      solution:
        "Chỉ xét số đo hợp lệ. Lưu biến inZone; khi khoảng cách < 10 và inZone là false thì tăng đếm. Cập nhật inZone; A hiện số lượt.",
      expected:
        "Giữ vật trong vùng không tăng thêm; ra ngoài rồi vào lại mới tăng.",
      test: "Thử 25 → 8 → 7 → 25 → 9 cm; A hiện 2.",
    },
  ],
};
export const difficulties: Record<
  string,
  { symptom: string; check: string; fix: string; prompt: string }[]
> = {
  common: [
    {
      symptom: "Máy tính không nhận micro:bit",
      check: "Bo có được cấp điện? Cáp có truyền dữ liệu? Có ổ MICROBIT không?",
      fix: "Rút nguồn, đổi cáp dữ liệu đã kiểm chứng và cổng USB khác. Nạp tệp vào ổ MICROBIT, không vào ổ máy tính.",
      prompt: "Con đã thấy ổ MICROBIT xuất hiện ở đâu?",
    },
    {
      symptom: "Chương trình chạy trên mô phỏng nhưng thiết bị không đổi",
      check: "Đã tải đúng dự án và nạp đúng bo chưa?",
      fix: "Kiểm tra tên dự án, nạp lại, chờ đèn ghi tệp dừng nhấp nháy. Thử chương trình tối thiểu trước khi ghép mạch.",
      prompt: "Mình có thể thử một biểu tượng đơn giản trước không?",
    },
    {
      symptom: "Thiết bị nóng, có mùi hoặc nghi chập nguồn",
      check: "Kiểm tra nguồn và đấu nối sau khi đã ngắt USB/pin.",
      fix: "Dừng hoạt động, ngắt toàn bộ nguồn, để giáo viên kiểm tra. Không thử tăng điện áp hay cấp nguồn lại khi chưa tìm nguyên nhân.",
      prompt: "Trước khi đổi dây, mình cần làm bước nào?",
    },
  ],
  ketnoi: [
    {
      symptom: "Scratch không ghép nối Bluetooth",
      check:
        "Scratch Link đã chạy? Extension micro:bit đã thêm? Bo đã nạp tệp kết nối Scratch?",
      fix: "Đóng các kết nối bo khác, mở Scratch Link, thêm đúng extension, nạp lại tệp kết nối rồi ghép đúng tên bo. Đảm bảo máy có Bluetooth.",
      prompt: "Nạp MakeCode và nạp tệp kết nối Scratch có cùng mục đích không?",
    },
    {
      symptom: "Nhấn A/B không đổi hình",
      check:
        "Đang thử MakeCode trên bo hay Scratch trên máy? Hai sự kiện có tách riêng?",
      fix: "Kiểm tra từng sự kiện A/B, đúng tên phông nền hoặc IconNames. Cho học sinh kiểm thử từng nút trước.",
      prompt: "Kết quả cần nhìn trên bo hay trên màn hình máy tính?",
    },
  ],
  den: [
    {
      symptom: "Đèn sáng sai màu hoặc cùng sáng",
      check:
        "Đối chiếu chân tín hiệu với bảng nối dây, GND và thứ tự chân trên module.",
      fix: "Ngắt nguồn; lần lượt kiểm tra mỗi đèn bằng chương trình bật một chân. Trong từng pha, đặt cả ba đầu ra để tắt hai đèn còn lại.",
      prompt: "Pha này cần bật chân nào và tắt những chân nào?",
    },
  ],
  mua: [
    {
      symptom: "Giá trị không đổi khi nhỏ nước",
      check:
        "Dùng DO hay AO? DO có vào P0? Dây hai cực tấm dò đã cắm? Loa IObit có chiếm P0?",
      fix: "Ngắt nguồn và kiểm tra dây; dùng DO cho bài đọc digital. Giáo viên chỉnh biến trở, thử khô/ướt. Giữ bo điều khiển và USB khô.",
      prompt: "Con đã ghi số lúc khô để so sánh chưa?",
    },
  ],
  hongngoai: [
    {
      symptom: "Remote không kích hoạt cảm biến",
      check:
        "Kiểm tra loại module, nguồn IR thử và chế độ tín hiệu tương thích.",
      fix: "Dùng nguồn IR thử đã được giáo viên kiểm tra; điều chỉnh ngưỡng và ánh sáng môi trường. Không dùng lửa làm nguồn thử.",
      prompt: "Một lần không nhận tín hiệu đã đủ kết luận mạch hỏng chưa?",
    },
  ],
  sieum: [
    {
      symptom: "Hiện dấu hỏi hoặc số không ổn định",
      check: "Kiểm tra Trig/Echo, GND chung, vật phẳng và mạch chia áp Echo.",
      fix: "Ngắt nguồn; giáo viên đo cầu chia áp trước khi nối P1. Thử bìa phẳng ở khoảng đo phù hợp; giữ hướng ổn định. Mô phỏng không thay việc kiểm tra điện áp thật.",
      prompt: "Dấu hỏi có nghĩa là chưa có xung hay vật ở 0 cm?",
    },
  ],
};
