import type { Locale } from '../types/chess';

export const translations = {
  en: {
    library:'Opening Library', study:'Study', memorize:'Memorize', opening_elo:'Opening Elo', tactic_elo:'Tactic Elo',
    points:'Points', streak:'Streak', due:'Due', sound:'Sound', opening_library:'Opening Library',
    variation_drill:'Variation Drill', opening_tactics:'Opening Tactics', step_back:'Back', step_forward:'Forward',
    arrows:'Arrows', hint:'Hint', retry:'Retry', completed:'Completed', mistake:'Mistake', book_move:'Book move',
    best_move:'Best move', coach_ready:'Choose the move', next_review:'Next review', explanation:'Explanation',
    study_mode:'Study Mode', memorize_mode:'Memorize Mode', select_opening:'Select an opening', play_for:'Play',
    opening_queens_gambit:'White takes central space and offers a pawn on c4.', opening_french:'Black counters d4 with c5 after building from e6.',
    opening_sicilian:'Black attacks d4 from c5 and creates an asymmetric position.', opening_italian:'White develops Bc4 and c3 toward d4.',
    note_qg_center:'d4 and c4 control the center. d5 releases the black central pawn.', note_french_chain:'The e-pawn advances, fixing d4 and opening the c1 bishop.',
    note_sicilian_najdorf:'a6 keeps the b5 square available while Black develops on the queenside.', note_italian_develop:'c3 supports d4 and Bc4 watches f7.',
    tactic_promotion:'Promote the pawn instead of moving the king.', tactic_development:'Develop the light-squared bishop to an active diagonal.',
    tactic_mate:'The queen and rook create a mating net.', tactic_french:'Advance the pawn chain or challenge d4 directly.', tactic_sicilian:'Use the open file or pin to win material.', tactic_italian:'Attack f7, the only pawn defended only by the king.'
  },
  vi: {
    library:'Thư viện khai cuộc', study:'Học', memorize:'Ghi nhớ', opening_elo:'Elo khai cuộc', tactic_elo:'Elo chiến thuật',
    points:'Điểm', streak:'Chuỗi', due:'Cần ôn', sound:'Âm thanh', opening_library:'Thư viện khai cuộc',
    variation_drill:'Luyện biến thể', opening_tactics:'Chiến thuật khai cuộc', step_back:'Lùi', step_forward:'Tiến',
    arrows:'Mũi tên', hint:'Gợi ý', retry:'Thử lại', completed:'Hoàn thành', mistake:'Sai nước', book_move:'Nước trong sách',
    best_move:'Nước tốt nhất', coach_ready:'Chọn nước đi', next_review:'Ôn tiếp theo', explanation:'Giải thích',
    study_mode:'Chế độ học', memorize_mode:'Chế độ ghi nhớ', select_opening:'Chọn khai cuộc', play_for:'Cầm quân',
    opening_queens_gambit:'Trắng chiếm không gian trung tâm và nhường tốt ở c4.', opening_french:'Đen đáp trả d4 bằng c5 sau khi dựng cấu trúc từ e6.',
    opening_sicilian:'Đen tấn công d4 từ c5 và tạo thế cờ bất đối xứng.', opening_italian:'Trắng phát triển Bc4 và c3 để chuẩn bị d4.',
    note_qg_center:'d4 và c4 kiểm soát trung tâm. d5 giải phóng tốt trung tâm của Đen.', note_french_chain:'Tốt e tiến lên, cố định d4 và mở đường cho tượng c1.',
    note_sicilian_najdorf:'a6 giữ ô b5 cho mã hoặc tượng trong lúc Đen phát triển hai cánh.', note_italian_develop:'c3 hỗ trợ d4 và Bc4 nhắm tới f7.',
    tactic_promotion:'Phong cấp tốt thay vì di chuyển vua.', tactic_development:'Đưa tượng ô sáng tới đường chéo tích cực.',
    tactic_mate:'Hậu và xe tạo lưới chiếu hết.', tactic_french:'Tiến chuỗi tốt hoặc đòi d4 trực tiếp.', tactic_sicilian:'Dùng cột mở hoặc ghim để thắng quân.', tactic_italian:'Tấn công f7, tốt duy nhất chỉ được vua bảo vệ.'
  }
} satisfies Record<Locale, Record<string, string>>;

export function t(locale: Locale, key: string, params?: Record<string, string | number>): string {
  const dictionary = translations[locale] as unknown as Record<string, string>;
  const english = translations.en as unknown as Record<string, string>;
  let text = dictionary[key] ?? english[key] ?? key;
  Object.entries(params ?? {}).forEach(([name, value]) => { text = text.replace(`{${name}}`, String(value)); });
  return text;
}
