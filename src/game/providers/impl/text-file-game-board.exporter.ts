import { Injectable } from '@nestjs/common';
import { writeFileSync } from 'fs';
import { dirname } from 'path';
import { mkdirSync } from 'fs';
import { GameBoard } from '../../models/game-board.model';
import { GameBoardExporter } from '../../models/game-board-exporter.interface';

@Injectable()
export class TextFileGameBoardExporter implements GameBoardExporter {

    constructor(private readonly filePath: string) { }

    async export(board: GameBoard): Promise<void> {
        try {
            const dir = dirname(this.filePath);
            mkdirSync(dir, { recursive: true });

            const lines: string[] = [];
            for (let y = 0; y < board.height; y++) {
                let row = '';
                for (let x = 0; x < board.width; x++) {
                    row += board.cells[y][x].state.toString();
                }
                lines.push(row);
            }

            const content = lines.join('\n');
            writeFileSync(this.filePath, content, 'utf8');

        } catch (error) {
            throw new Error(`Failed to export board to '${this.filePath}': ${error instanceof Error ? error.message : error}`);
        }
    }
}
