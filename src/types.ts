export interface Expense {
  id: string;
  product: string;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  comment: string;
}
