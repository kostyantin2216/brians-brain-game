import { GameBoard } from "./game-board.model";

export interface GameBoardFactory {
    createBoard(): GameBoard;
}
