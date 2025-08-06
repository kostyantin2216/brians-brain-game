import { GameBoardFactory } from "../models/game-board-factory.interface";
import { GameBoard } from "../models/game-board.model";

export interface GameService {
    initializeBoard(gameBoardFactory: GameBoardFactory): void;
    nextGeneration(): void;
    isDeadGeneration(): boolean;
    getBoard(): GameBoard;
}

export const GameService = Symbol.for("GameService");
