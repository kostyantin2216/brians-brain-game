import { Injectable } from '@nestjs/common';
import { CellState } from '../../models/cell-state.enum';
import { Cell } from '../../models/cell.model';
import { GameBoard } from '../../models/game-board.model';
import { GameBoardFactory } from '../../models/game-board-factory.interface';
import { GameService } from '../game.service';

@Injectable()
export class GameServiceImpl implements GameService {
    private board: GameBoard = { width: 0, height: 0, cells: [] };

    constructor() { }

    initializeBoard(gameBoardFactory: GameBoardFactory): void {
        this.board = gameBoardFactory.createBoard();
    }

    getBoard(): GameBoard {
        return this.board;
    }

    nextGeneration(): void {
        this.board.cells = this.board.cells.map((row, y) => row.map((_, x) => ({
            state: this.calculateNextCellState(x, y),
        })));
    }

    isDeadGeneration(): boolean {
        for (let y = 0; y < this.board.height; y++) {
            for (let x = 0; x < this.board.width; x++) {
                if (this.board.cells[y][x].state !== CellState.OFF) {
                    return false;
                }
            }
        }
        return true;
    }

    private calculateNextCellState(x: number, y: number): CellState {
        const cell = this.board.cells[y][x];
        switch (cell.state) {
            case CellState.ON:
                return CellState.DYING;
            case CellState.DYING:
                return CellState.OFF;
            case CellState.OFF:
                const livingNeighbors = this.countLivingNeighbors(x, y);
                return livingNeighbors === 2 ? CellState.ON : CellState.OFF;
            default:
                throw new Error('Unknown cell state');
        }
    }

    private countLivingNeighbors(x: number, y: number): number {
        const neighbors = this.getNeighbors(x, y);
        return neighbors.filter(neighbor => neighbor.state === CellState.ON).length;
    }

    private getNeighbors(x: number, y: number): Cell[] {
        const neighbors: Cell[] = [];
        for (let i = -1; i <= 1; i++) {
            for (let j = -1; j <= 1; j++) {
                if (i === 0 && j === 0) continue; // skip current cell
                const newX = x + i;
                const newY = y + j;
                if (newX >= 0 && newX < this.board.width && newY >= 0 && newY < this.board.height) {
                    neighbors.push(this.board.cells[newY][newX]);
                }
            }
        }
        return neighbors;
    }
}