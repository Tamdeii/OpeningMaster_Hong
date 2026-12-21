import type { Locale } from '../types/chess';

export const translations = {
  en: {
    library:'Opening Library', study:'Study', memorize:'Memorize', opening_elo:'Opening Elo', tactic_elo:'Tactic Elo',
    points:'Points', streak:'Streak', due:'Due', sound:'Sound', opening_library:'Opening Library',
    variation_drill:'Variation Drill', opening_tactics:'Opening Tactics', step_back:'Back', step_forward:'Forward',
    search_openings:'Search openings, ECO codes, or variations', clear_search:'Clear search',
    opening_count_single:'{count} opening', opening_count:'{count} openings',
    no_openings_found:'No openings match your search or filters.',
    opening_variation_count:'{count} variations', opening_variation_count_single:'{count} variation', opening_database_description:'ECO {eco} · {count} named lines.',
    filter_openings:'Filter openings', opening_filter_all:'All openings', opening_filter_incomplete:'Still learning', opening_filter_learned:'Learned',
    opening_lines_learned:'{learned}/{total} lines learned', opening_line_learned:'Learned', opening_line_not_learned:'Not learned',
    opening_position_preview:'{name} position preview', continue_opening:'Continue', select_variation:'Choose a variation',
    study_line:'Study line', practice_line:'Practice line', back_to_variations:'← Back to variations', close:'Close',
    arrows:'Arrows', hint:'Hint', retry:'Retry', next:'Next', no_tactics_available:'No puzzles for this variation yet.', tactic_lichess:'Solve the forcing line. The opponent reply plays automatically.', completed:'Completed', mistake:'Mistake', book_move:'Book move',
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
    search_openings:'Tìm khai cuộc, mã ECO hoặc biến thể', clear_search:'Xóa tìm kiếm',
    opening_count_single:'{count} khai cuộc', opening_count:'{count} khai cuộc',
    no_openings_found:'Không tìm thấy khai cuộc phù hợp với tìm kiếm hoặc bộ lọc.',
    opening_variation_count:'{count} biến thể', opening_variation_count_single:'{count} biến thể', opening_database_description:'Mã ECO {eco} · {count} dòng khai cuộc.',
    filter_openings:'Lọc khai cuộc', opening_filter_all:'Tất cả', opening_filter_incomplete:'Đang học', opening_filter_learned:'Đã học',
    opening_lines_learned:'Đã học {learned}/{total} biến thể', opening_line_learned:'Đã học', opening_line_not_learned:'Chưa học',
    opening_position_preview:'Thế cờ xem trước: {name}', continue_opening:'Tiếp tục', select_variation:'Chọn biến thể',
    study_line:'Xem khai cuộc', practice_line:'Luyện tập', back_to_variations:'← Quay lại danh sách biến thể', close:'Đóng',
    arrows:'Mũi tên', hint:'Gợi ý', retry:'Thử lại', next:'Tiếp', no_tactics_available:'Chưa có câu đố cho biến thể này.', tactic_lichess:'Tìm chuỗi nước bắt buộc. Đối thủ sẽ tự đi nước đáp trả.', completed:'Hoàn thành', mistake:'Sai nước', book_move:'Nước trong sách',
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
