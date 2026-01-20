
export enum PrizeType {
  ALL_DIGITS = -1
}

export interface PrizeConfig {
  id: string;
  name: string;
  type: number; // Số lượng chữ số cần lấy (1, 2, 3, 4, 5...)
  quantity: number;
}

export interface WinningResult {
  id: string;
  prizeId: string; // Quan trọng để đồng bộ hóa
  prizeName: string;
  winningNumber: string;
  timestamp: number;
}
