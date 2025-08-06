import { readFileSync } from 'fs';
import { CellState } from "../../models/cell-state.enum";
import { GameBoard } from "../../models/game-board.model";
import { GameBoardFactory } from "../../models/game-board-factory.interface";

export class TextFileGameBoardFactory implements GameBoardFactory {

    constructor(
        private readonly filePath: string
    ) { }

    createBoard(): GameBoard {
        try {
            const fileContent = readFileSync(this.filePath, 'utf-8');
            const lines = fileContent.trim().split('\n').filter(line => line.trim() !== '');
            
            if (lines.length === 0) {
                throw new Error('File is empty or contains no valid rows');
            }

            const height = lines.length;
            const width = lines[0].length;

            for (let i = 0; i < lines.length; i++) {
                if (lines[i].length !== width) {
                    throw new Error(`Row ${i + 1} has length ${lines[i].length}, expected ${width}`);
                }
            }

            const cells = lines.map((line, y) => 
                Array.from(line).map((char, x) => {
                    const stateValue = parseInt(char, 10);
                    
                    if (isNaN(stateValue) || ![0, 1, 2].includes(stateValue)) {
                        throw new Error(`Invalid cell state '${char}' at position (${x}, ${y}). Valid values are 0, 1, 2`);
                    }
                    
                    return {
                        state: stateValue as CellState
                    };
                })
            );

            return {
                width,
                height,
                cells
            };
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            throw new Error(`Failed to load game board from file '${this.filePath}': ${errorMessage}`);
        }
    }
}
