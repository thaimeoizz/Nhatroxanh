import { Room } from '../types';

export interface RoomDuplicateResult {
  codeConflict?: Room;
  nameConflict?: Room;
  hasDuplicate: boolean;
}

export interface RoomMutationResult {
  success: boolean;
  error?: string;
  pendingConfirmation?: boolean;
}

export interface RoomSuggestion {
  code: string;
  name: string;
}

/**
 * Chuẩn hóa chuỗi mã/tên phòng để so sánh không phân biệt hoa thường
 * và loại bỏ khoảng trắng thừa.
 */
export function normalizeRoomText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Làm sạch chuỗi mã/tên phòng trước khi lưu.
 */
export function sanitizeRoomCode(code: string): string {
  return code.trim().replace(/\s+/g, '').toUpperCase();
}

export function sanitizeRoomName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

/**
 * Kiểm tra xem mã phòng hoặc tên phòng có bị trùng với các phòng hiện có không.
 * Khi chỉnh sửa, truyền `excludeRoomId` để bỏ qua chính phòng đang sửa.
 */
export function findRoomDuplicates(
  rooms: Room[],
  code: string,
  name: string,
  excludeRoomId?: string
): RoomDuplicateResult {
  const normalizedCode = sanitizeRoomCode(code).toLowerCase();
  const normalizedName = normalizeRoomText(name);

  let codeConflict: Room | undefined;
  let nameConflict: Room | undefined;

  for (const room of rooms) {
    if (excludeRoomId && room.id === excludeRoomId) {
      continue;
    }

    if (
      !codeConflict &&
      normalizedCode &&
      sanitizeRoomCode(room.code).toLowerCase() === normalizedCode
    ) {
      codeConflict = room;
    }

    if (!nameConflict && normalizedName && normalizeRoomText(room.name) === normalizedName) {
      nameConflict = room;
    }

    if (codeConflict && nameConflict) {
      break;
    }
  }

  return {
    codeConflict,
    nameConflict,
    hasDuplicate: Boolean(codeConflict || nameConflict)
  };
}

/**
 * Gợi ý mã phòng và tên phòng khả dụng kế tiếp theo tầng (vd: Tầng 1 -> P109 / Phòng 109).
 */
export function getNextAvailableRoomSuggestion(
  rooms: Room[],
  floor: number,
  excludeRoomId?: string
): RoomSuggestion {
  const safeFloor = Number.isFinite(floor) && floor >= 1 ? Math.floor(floor) : 1;
  const baseNumber = safeFloor * 100;

  for (let offset = 1; offset <= 99; offset++) {
    const roomNumber = baseNumber + offset;
    const candidateCode = `P${roomNumber}`;
    const candidateName = `Phòng ${roomNumber}`;
    const { hasDuplicate } = findRoomDuplicates(rooms, candidateCode, candidateName, excludeRoomId);

    if (!hasDuplicate) {
      return {
        code: candidateCode,
        name: candidateName
      };
    }
  }

  // Fallback nếu tầng đã vượt 99 phòng
  let extra = 100;
  while (true) {
    const roomNumber = baseNumber + extra;
    const candidateCode = `P${roomNumber}`;
    const candidateName = `Phòng ${roomNumber}`;
    const { hasDuplicate } = findRoomDuplicates(rooms, candidateCode, candidateName, excludeRoomId);
    if (!hasDuplicate) {
      return { code: candidateCode, name: candidateName };
    }
    extra++;
  }
}
