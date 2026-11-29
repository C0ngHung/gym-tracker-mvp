import type { Exercise } from '@/types/exercise.types'

/**
 * Exercise catalog. Names/cues follow the program spec; video links live in
 * video-links.json (written only by scripts/verify-youtube.ts).
 */
export const exercises: readonly Exercise[] = [
  // ── Block 1 · Khởi động & mở khớp ────────────────────────────────────────
  {
    id: 'thoracic-extension',
    nameEn: 'Thoracic Extension',
    nameVi: 'Ngửa lưng trên qua ống lăn/ghế tập',
    equipment: 'mobility',
    cues: ['Mở cột sống ngực, giúp lồng ngực đỡ bị khép/lõm về phía trước.'],
  },
  {
    id: 'band-pull-apart',
    nameEn: 'Band Pull-Apart',
    nameVi: 'Kéo dây kháng lực ra hai bên',
    equipment: 'band',
    cues: ['Kích hoạt vai sau và lưng giữa.'],
  },
  {
    id: 'band-face-pull',
    nameEn: 'Band Face Pull',
    nameVi: 'Face Pull dây kháng lực nhẹ',
    equipment: 'band',
    cues: ['Kích hoạt vai sau và lưng giữa.'],
  },
  {
    id: 'scapular-push-up',
    nameEn: 'Scapular Push-up',
    nameVi: 'Chống đẩy bả vai',
    equipment: 'bodyweight',
    cues: ['Bôi trơn xương bả vai.'],
  },
  {
    id: 'wall-slide',
    nameEn: 'Wall Slide',
    nameVi: 'Trượt tay dọc tường',
    equipment: 'bodyweight',
    cues: ['Bôi trơn xương bả vai.'],
  },
  {
    id: 'hip-switch-90-90',
    nameEn: '90/90 Hip Switch',
    nameVi: 'Đổi hông 90/90',
    equipment: 'mobility',
    cues: ['Giải tỏa cơ gập hông cho dân văn phòng.'],
  },
  {
    id: 'worlds-greatest-stretch',
    nameEn: "World's Greatest Stretch",
    nameVi: 'Giãn mở hông – ngực toàn thân',
    equipment: 'mobility',
    cues: ['Giải tỏa cơ gập hông cho dân văn phòng.'],
  },
  {
    id: 'glute-bridge',
    nameEn: 'Glute Bridge',
    nameVi: 'Nằm đẩy hông không tạ',
    equipment: 'bodyweight',
    cues: ['Đánh thức cơ mông để không bị đau lưng dưới khi Squat/RDL.'],
  },

  // ── Block 2 · Upper A ────────────────────────────────────────────────────
  {
    id: 'incline-db-press',
    nameEn: 'Incline Dumbbell Press',
    nameVi: 'Đẩy tạ đơn ghế nghiêng 25–30°',
    equipment: 'dumbbell',
    cues: [
      'Ưu tiên số 1 cho ngực lõm: đẩy ngực trên tạo độ dày phần xương đòn.',
      'Khuỷu tay khép góc ~45° so với thân.',
      'Hạ chậm 2–3 giây, xuống sâu vừa tầm êm vai (không ép gãy cổ vai xuống quá sâu).',
    ],
  },
  {
    id: 'chest-supported-machine-row',
    nameEn: 'Chest-Supported Machine Row',
    nameVi: 'Chèo lưng tựa ngực (máy)',
    equipment: 'machine',
    cues: [
      'Đệm tựa ngực triệt tiêu mỏi lưng dưới sau 8h ngồi văn phòng.',
      'Kéo bả vai ép về sau để mở lồng ngực, đối trọng với bài đẩy.',
    ],
  },
  {
    id: 'pec-deck-fly',
    nameEn: 'Pec Deck Fly',
    nameVi: 'Máy ép ngực',
    equipment: 'machine',
    cues: [
      'Bài tạo rãnh ngực: ép ngang giúp siết hết biên độ trong cùng (shortened position) mà bài đẩy tạ không tới được.',
      'Giữ 1 giây ở điểm ép chặt nhất.',
    ],
  },
  {
    id: 'seated-cable-fly',
    nameEn: 'Seated Cable Fly',
    nameVi: 'Ép ngực ngồi với cáp',
    equipment: 'cable',
    cues: [
      'Bài tạo rãnh ngực: ép ngang giúp siết hết biên độ trong cùng (shortened position) mà bài đẩy tạ không tới được.',
      'Giữ 1 giây ở điểm ép chặt nhất.',
    ],
  },
  {
    id: 'weighted-pull-up',
    nameEn: 'Weighted Pull-up',
    nameVi: 'Kéo xà đơn đeo tạ',
    equipment: 'weighted_bodyweight',
    cues: [
      'Tận dụng thế mạnh calisthenics để mở rộng xô chữ V.',
      'Kéo ngực hướng thanh xà, giữ thân gọn, không ưỡn võng lưng dưới.',
    ],
  },
  {
    id: 'cable-lateral-raise',
    nameEn: 'Cable Lateral Raise',
    nameVi: 'Bay vai ngang từng tay với cáp',
    equipment: 'cable',
    cues: [
      'Đặt puly ngang tầm cổ tay/đùi để tạo lực căng đều từ đáy.',
      'Kéo nhẹ ra ngang và hơi về trước ~20°, không nhún cầu vai.',
    ],
  },
  {
    id: 'face-pull',
    nameEn: 'Face Pull',
    nameVi: 'Kéo dây thừng về trán',
    equipment: 'cable',
    cues: [
      'Cân bằng vai sau, chống cuộn vai văn phòng.',
      'Cuối nhịp kéo hãy xoay ngoài cổ tay như tư thế gồng cơ tay trước.',
    ],
  },
  {
    id: 'overhead-cable-tricep-extension',
    nameEn: 'Overhead Cable Tricep Extension',
    nameVi: 'Duỗi tay sau qua đầu (cáp)',
    equipment: 'cable',
    cues: ['Kéo giãn tối đa đầu dài tay sau (phần chiếm nhiều thể tích cánh tay nhất).'],
  },
  {
    id: 'hammer-curl',
    nameEn: 'Hammer Curl',
    nameVi: 'Cuốn búa tạ đơn',
    equipment: 'dumbbell',
    cues: ['Phát triển cơ cánh tay ngoài (brachialis) và cẳng tay, giúp cánh tay nhìn dày chắc.'],
  },

  // ── Block 2 · Lower A ────────────────────────────────────────────────────
  {
    id: 'barbell-back-squat',
    nameEn: 'Barbell Back Squat',
    nameVi: 'Squat tạ đòn sau lưng',
    equipment: 'barbell',
    cues: [
      'Kích thích mật độ xương & đùi trước: chịu tải dọc trục giúp cải thiện chỉ số chất khoáng (3.45 kg đang sát đáy).',
      'Nếu lưng dưới mỏi hoặc cổ chân cứng, ưu tiên Hack Squat để cô lập đùi trước an toàn hơn.',
    ],
  },
  {
    id: 'hack-squat',
    nameEn: 'Hack Squat',
    nameVi: 'Squat máy Hack',
    equipment: 'machine',
    cues: ['Ưu tiên khi lưng dưới mỏi hoặc cổ chân cứng: cô lập đùi trước an toàn hơn.'],
  },
  {
    id: 'dumbbell-rdl',
    nameEn: 'Dumbbell Romanian Deadlift',
    nameVi: 'RDL tạ đơn',
    equipment: 'dumbbell',
    cues: [
      'Đẩy hông ra sau hết cỡ (hip hinge), đầu gối hơi chùng giữ cố định.',
      'Hạ tạ sát đùi tới dưới gối 1 chút; khi thấy đùi sau căng hết thì đẩy hông đứng lên.',
    ],
  },
  {
    id: 'bulgarian-split-squat',
    nameEn: 'Bulgarian Split Squat',
    nameVi: 'Squat 1 chân sau kê ghế',
    equipment: 'dumbbell',
    unilateral: 'leg',
    cues: [
      'Bù chênh lệch hai chân.',
      'Giữ thân hơi đổ nhẹ 15° để ăn vào mông-đùi trước, đồng thời kéo giãn hông chân sau.',
    ],
  },
  {
    id: 'seated-leg-curl',
    nameEn: 'Seated Leg Curl',
    nameVi: 'Móc đùi sau máy ngồi',
    equipment: 'machine',
    cues: [
      'Tư thế ngồi gập hông giúp kéo giãn đùi sau tối ưu hơn nằm móc.',
      'Kiểm soát pha duỗi chân ra 2 giây.',
    ],
  },
  {
    id: 'standing-calf-raise',
    nameEn: 'Standing Calf Raise',
    nameVi: 'Nhón bắp chân đứng',
    equipment: 'machine',
    cues: [
      'Dừng 2 giây ở điểm giãn dưới cùng để triệt tiêu lực bật lò xo của gân gót.',
      'Nhón thẳng lên hết cỡ.',
    ],
  },
  {
    id: 'hanging-leg-raise',
    nameEn: 'Hanging Leg Raise',
    nameVi: 'Treo xà nâng chân',
    equipment: 'bodyweight',
    cues: [
      'Thay vì đá thẳng chân bằng lực gập hông, hãy cuộn xương chậu hướng lên ngực.',
      'Thở ra hết ở đỉnh để vào cơ bụng thực sự.',
    ],
  },

  // ── Block 2 · Upper B ────────────────────────────────────────────────────
  {
    id: 'flat-machine-chest-press',
    nameEn: 'Flat Machine Chest Press',
    nameVi: 'Máy đẩy ngực ngang',
    equipment: 'machine',
    cues: [
      'Độ ổn định cao của máy giúp đẩy sát ngưỡng mỏi vào cơ ngực mà không lo chòng chành vai hay dội tạ lên phần xương ức hơi lõm.',
    ],
  },
  {
    id: 'smith-press-15',
    nameEn: 'Smith Press (15° incline)',
    nameVi: 'Smith Press nghiêng nhẹ 15°',
    equipment: 'smith',
    cues: [
      'Độ ổn định cao của Smith giúp đẩy sát ngưỡng mỏi vào cơ ngực mà không lo chòng chành vai hay dội tạ lên phần xương ức hơi lõm.',
    ],
  },
  {
    id: 'neutral-grip-lat-pulldown',
    nameEn: 'Neutral-Grip Lat Pulldown',
    nameVi: 'Kéo xô tay cầm hẹp/trung lập',
    equipment: 'cable',
    cues: [
      'Kéo thẳng khuỷu tay ép xuống phía hông, ngực mở nhẹ lên trên.',
      'Rất thân thiện khớp vai & cổ tay.',
    ],
  },
  {
    id: 'low-to-high-cable-fly',
    nameEn: 'Low-to-High Cable Fly',
    nameVi: 'Ép cáp từ dưới lên',
    equipment: 'cable',
    cues: ['Khuyến nghị chính: đưa cánh tay chéo lên trên giúp ăn sâu vào ngực trên–trong và cực êm vai.'],
  },
  {
    id: 'weighted-dips',
    nameEn: 'Weighted Dips',
    nameVi: 'Dips đeo tạ (form ngực)',
    equipment: 'weighted_bodyweight',
    cues: [],
    warning:
      'Cẩn thận xương ức và khớp vai: chỉ chọn Dips nếu vai & xương ức hoàn toàn thoải mái ở điểm sâu nhất.',
  },
  {
    id: 'single-arm-dumbbell-row',
    nameEn: 'Single-Arm Dumbbell Row',
    nameVi: 'Chèo tạ đơn 1 tay',
    equipment: 'dumbbell',
    unilateral: 'arm',
    cues: ['Kéo tạ theo đường vòng cung nhẹ hướng về túi quần sau để vào xô.'],
  },
  {
    id: 'dumbbell-lateral-raise',
    nameEn: 'Dumbbell Lateral Raise',
    nameVi: 'Bay vai ngang tạ đơn',
    equipment: 'dumbbell',
    cues: [
      'Đưa tạ lên theo góc chữ V (hơi chếch trước thân 20–30°), dẫn chuyển động bằng khuỷu tay.',
      'Giữ nhịp hạ chậm.',
    ],
  },
  {
    id: 'reverse-pec-deck',
    nameEn: 'Reverse Pec Deck',
    nameVi: 'Ép vai sau trên máy',
    equipment: 'machine',
    cues: [
      'Đẩy tay sang hai bên bằng cơ vai sau chứ không ép hai bả vai va mạnh vào nhau.',
      'Giữ lưng và vai cân đối với ngày đẩy ngực.',
    ],
  },
  {
    id: 'cable-tricep-pushdown',
    nameEn: 'Cable Tricep Pushdown',
    nameVi: 'Kéo cáp tay sau',
    equipment: 'cable',
    cues: ['Khóa cố định khuỷu tay sát thân người, đẩy duỗi thẳng cẳng tay xuống hoàn toàn.'],
  },
  {
    id: 'incline-dumbbell-curl',
    nameEn: 'Incline Dumbbell Curl',
    nameVi: 'Cuốn tay trước ghế nghiêng 45–60°',
    equipment: 'dumbbell',
    cues: [
      'Ghế ngả kéo giãn bắp tay trước ngay từ điểm bắt đầu.',
      'Không vung vai đưa khuỷu tay ra trước.',
    ],
  },

  // ── Block 2 · Lower B ────────────────────────────────────────────────────
  {
    id: 'barbell-rdl',
    nameEn: 'Barbell Romanian Deadlift',
    nameVi: 'RDL tạ đòn',
    equipment: 'barbell',
    cues: [
      'Chỉnh từ 6–8 lên 8–10 reps để bảo vệ lưng dưới và tối ưu lực căng lên đùi sau – mông.',
      'Hạ tạ kiểm soát 2–3 giây, giữ thanh đòn sát chân.',
    ],
  },
  {
    id: 'leg-press',
    nameEn: 'Leg Press',
    nameVi: 'Máy đạp đùi',
    equipment: 'machine',
    cues: [
      'Đặt chân ở nửa dưới bàn đạp, rộng bằng vai để ưu tiên đùi trước.',
      'Xuống sâu tới ngay trước khi mông bắt đầu cuộn nhấc khỏi đệm, không khóa khớp gối ở đỉnh.',
    ],
  },
  {
    id: 'single-leg-leg-extension',
    nameEn: 'Single-Leg Leg Extension',
    nameVi: 'Đá đùi trước từng chân',
    equipment: 'machine',
    unilateral: 'leg',
    cues: [
      'Đá từng chân giúp triệt tiêu lực bù của chân khỏe và giữ khớp gối cân đối.',
      'Dừng 1 giây ở điểm duỗi thẳng.',
    ],
  },
  {
    id: 'lying-leg-curl',
    nameEn: 'Lying Leg Curl',
    nameVi: 'Móc đùi sau máy nằm',
    equipment: 'machine',
    cues: ['Giữ hông ép sát xuống đệm ghế suốt hiệp (tránh võng lưng dưới khi kéo tạ lên).'],
  },
  {
    id: 'seated-calf-raise',
    nameEn: 'Seated Calf Raise',
    nameVi: 'Nhón bắp chân ngồi',
    equipment: 'machine',
    cues: [
      'Tác động trực tiếp vào cơ dép (soleus), giúp cổ chân và bắp chân nhìn dày đầy hơn.',
      'Dừng 2 giây ở điểm đáy.',
    ],
  },
  {
    id: 'cable-crunch',
    nameEn: 'Cable Crunch',
    nameVi: 'Gập bụng với cáp',
    equipment: 'cable',
    cues: [
      'Cố định hông tại chỗ; cuộn tròn phần lưng trên gập xương sườn hướng về phía rốn.',
      'Thở hết hơi ra ở điểm gập (rất tốt để hạ khung sườn nếu có xu hướng loe sườn dưới).',
    ],
  },

  // ── Block 3 · Zone 2 cardio & giãn cơ ────────────────────────────────────
  {
    id: 'incline-treadmill-walk',
    nameEn: 'Incline Treadmill Walk',
    nameVi: 'Đi bộ dốc nhẹ trên máy',
    equipment: 'cardio',
    cues: ['Độ dốc 4–7%, tốc độ ~4.5–5.5 km/h.'],
  },
  {
    id: 'stationary-bike-zone2',
    nameEn: 'Stationary Bike (Zone 2)',
    nameVi: 'Đạp xe cố định',
    equipment: 'cardio',
    cues: [],
  },
  {
    id: 'doorway-pec-stretch',
    nameEn: 'Doorway Pec Stretch',
    nameVi: 'Giãn cơ ngực trước bên khung cửa',
    equipment: 'mobility',
    cues: [],
  },
  {
    id: 'couch-stretch',
    nameEn: 'Couch Stretch',
    nameVi: 'Giãn cơ gập hông kiểu Couch',
    equipment: 'mobility',
    cues: [],
  },
  {
    id: 'kneeling-hip-flexor-stretch',
    nameEn: 'Kneeling Hip Flexor Stretch',
    nameVi: 'Giãn cơ gập hông quỳ một gối',
    equipment: 'mobility',
    cues: [],
  },
]
