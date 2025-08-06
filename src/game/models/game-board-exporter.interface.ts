import { GameBoard } from './game-board.model';

export interface GameBoardExporter {
    /**
     * Export a game board to the configured destination
     * @param board The game board to export
     * @returns Promise that resolves when export is complete
     */
    export(board: GameBoard): Promise<void>;
}
