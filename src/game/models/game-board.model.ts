import { Cell } from "./cell.model";

export interface GameBoard {
    width: number;
    height: number;
    cells: Cell[][];
}
