import { CellState } from "../../models/cell-state.enum";
import { GameBoard } from "../../models/game-board.model";
import { GameBoardFactory } from "../../models/game-board-factory.interface";

export class RandomGameBoardFactory implements GameBoardFactory {

    constructor(
        private readonly width: number,
        private readonly height: number
    ) { }

    createBoard(): GameBoard {
        return {
            width: this.width,
            height: this.height,
            cells: Array.from({ length: this.height }, () => 
                Array.from({ length: this.width }, () => ({
                    state: Math.random() > 0.5 ? CellState.ON : CellState.OFF
                }))
            )
        };
    }
}
