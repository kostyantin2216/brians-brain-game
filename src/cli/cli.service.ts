import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { existsSync, statSync } from 'fs';
import { CellState } from '../game/models/cell-state.enum';
import { GameService } from '../game/providers/game.service';
import { RandomGameBoardFactory } from '../game/providers/impl/random-game-board.factory';
import { TextFileGameBoardFactory } from '../game/providers/impl/text-file-game-board.factory';
import { TextFileGameBoardExporter } from '../game/providers/impl/text-file-game-board.exporter';
import { sleep } from '../utils';

@Injectable()
export class CliService implements OnModuleInit {
    constructor(
        @Inject(GameService)
        private readonly gameService: GameService
    ) { }

    onModuleInit() {
        this.setupCliInterface();
    }

    private setupCliInterface(): void {
        console.clear();
        console.log('Available commands:');
        console.log('  init <width> <height> - Initialize game board with random pattern');
        console.log('  load <file> - Load game board from text file');
        console.log('  export <file> - Export current board to text file');
        console.log('  step - Execute one generation');
        console.log('  run <generations> <delay> - Run simulation for specified generations with delay (ms)');
        console.log('  help - Show help message');
        console.log('  exit - Exit the application');

        process.stdin.setEncoding('utf8');
        process.stdin.on('data', (data) => {
            this.processCommand(data.toString().trim());
        });
    }

    private processCommand(command: string): void {
        const parts = command.split(' ');
        const cmd = parts[0].toLowerCase();

        switch (cmd) {
            case 'init':
                const width = parseInt(parts[1], 10);
                const height = parseInt(parts[2], 10);

                if (!parts[1] || !parts[2]) {
                    console.log('Please specify both width and height. Usage: init <width> <height>');
                    break;
                }

                if (isNaN(width) || isNaN(height)) {
                    console.log('Width and height must be valid numbers. Usage: init <width> <height>');
                    break;
                }

                if (width <= 0 || height <= 0) {
                    console.log('Width and height must be positive numbers greater than 0.');
                    break;
                }

                if (width > 100 || height > 100) {
                    console.log('Width and height must be 100 or less.');
                    break;
                }

                this.initRandomBoard(width, height);
                break;
            case 'load':
                const filePath = parts[1];

                if (!filePath || filePath.trim() === '') {
                    console.log('Please specify a file path. Usage: load <file>');
                    break;
                }

                if (!filePath.toLowerCase().endsWith('.txt')) {
                    console.log('Only .txt files are supported. Please use a .txt file.');
                    console.log('Example: load ./patterns/sample.txt');
                    break;
                }

                this.loadBoardFromFile(filePath);
                break;
            case 'export':
                const exportPath = parts[1];

                if (!exportPath || exportPath.trim() === '') {
                    console.log('Please specify a file path. Usage: export <file>');
                    break;
                }

                if (!exportPath.toLowerCase().endsWith('.txt')) {
                    console.log('Only .txt files are supported. Please use a .txt file.');
                    console.log('Example: export ./saved/my-pattern.txt');
                    break;
                }

                this.exportBoardToFile(exportPath);
                break;
            case 'step':
                const stepBoard = this.gameService.getBoard();
                if (stepBoard.width === 0 || stepBoard.height === 0) {
                    console.log('Error: Game board must be initialized before stepping. Use "init" or "load" command first.');
                    break;
                }
                this.gameService.nextGeneration();
                this.displayBoard();
                break;
            case 'run':
                const runBoard = this.gameService.getBoard();
                if (runBoard.width === 0 || runBoard.height === 0) {
                    console.log('Error: Game board must be initialized before running simulation. Use "init" or "load" command first.');
                    break;
                }

                const generations = parseInt(parts[1], 10) || 100;
                const delay = parseInt(parts[2], 10) || 500;

                if (parts[1] && isNaN(parseInt(parts[1], 10))) {
                    console.log('Generations must be a valid number. Usage: run <generations> <delay>');
                    break;
                }

                if (generations <= 0) {
                    console.log('Generations must be a positive number greater than 0.');
                    break;
                }

                if (generations > 10000) {
                    console.log('Generations must be 10,000 or less.');
                    break;
                }

                if (parts[2] && isNaN(parseInt(parts[2], 10))) {
                    console.log('Delay must be a valid number in milliseconds. Usage: run <generations> <delay>');
                    break;
                }

                if (delay < 0) {
                    console.log('Delay must be 0 or greater (0 = no delay).');
                    break;
                }

                if (delay > 60000) {
                    console.log('Delay must be 60,000ms (60 seconds) or less.');
                    break;
                }

                this.runSimulation(generations, delay);
                break;
            case 'help':
                this.showHelp();
                break;
            case 'exit':
                process.exit(0);
            default:
                console.log('Unknown command. Type "help" for available commands.');
        }
    }

    private initRandomBoard(width: number, height: number): void {
        this.gameService.initializeBoard(new RandomGameBoardFactory(width, height));
        this.displayBoard('Random Generation');
    }

    private loadBoardFromFile(filePath: string): void {
        try {
            // Check if file exists
            if (!existsSync(filePath)) {
                console.log(`File not found: ${filePath}`);
                console.log('Make sure the file exists and the path is correct.');
                console.log('Available patterns: patterns/sample.txt, patterns/checkerboard.txt, patterns/line.txt');
                return;
            }

            // Check if it's actually a file (not a directory)
            const stats = statSync(filePath);
            if (!stats.isFile()) {
                console.log(`Path is not a file: ${filePath}`);
                return;
            }

            // Check file size to prevent loading huge files
            if (stats.size > 1024 * 1024) { // 1MB limit
                console.log(`File is too large (${Math.round(stats.size / 1024)}KB). Maximum size is 1MB.`);
                return;
            }

            this.gameService.initializeBoard(new TextFileGameBoardFactory(filePath));
            this.displayBoard(`Loaded from ${filePath}`);

        } catch (error) {
            console.log(`Error loading file: ${error instanceof Error ? error.message : error}`);
            console.log('Please check the file path and ensure the file contains valid pattern data.');
        }
    }

    private async exportBoardToFile(destination: string): Promise<void> {
        const board = this.gameService.getBoard();
        if (board.width === 0 || board.height === 0) {
            console.log('Error: Game board must be initialized before exporting. Use "init" or "load" command first.');
            return;
        }

        if (!destination || destination.trim() === '') {
            console.log('Error: Export destination cannot be empty.');
            return;
        }

        if (!destination.endsWith('.txt')) {
            destination += '.txt';
        }

        try {
            const exporter = new TextFileGameBoardExporter(destination);
            await exporter.export(board);
            console.log(`Board exported successfully to '${destination}'`);
        } catch (error) {
            console.log(`Error exporting board: ${error instanceof Error ? error.message : error}`);
        }
    }

    private displayBoard(title?: string): void {
        console.clear();
        if (title) {
            console.log(title);
        }

        const board = this.gameService.getBoard();
        console.log(`Board (${board.width}x${board.height}):`);

        const border = '-' + '-'.repeat((board.width * 2) - 1) + '-';
        console.log(border);

        for (let y = 0; y < board.height; y++) {
            let row = '|';
            for (let x = 0; x < board.width; x++) {
                const state = board.cells[y][x].state;
                row += this.resolveCellSymbol(state);
                if (x < board.width - 1) {
                    row += ' ';
                }
            }
            row += '|';
            console.log(row);
        }

        console.log(border);
    }

    private resolveCellSymbol(state: CellState): string {
        switch (state) {
            case CellState.ON:
                return 'O';
            case CellState.DYING:
                return '.';
            case CellState.OFF:
                return ' ';
            default:
                throw new Error('Unknown cell state');
        }
    }

    private async runSimulation(generations: number, delay: number): Promise<void> {
        console.log(`Running simulation for ${generations} generations with ${delay}ms delay...`);
        console.log('Press Ctrl+C to stop the simulation\n');
        await sleep(1000);

        for (let i = 0; i < generations; i++) {
            this.displayBoard();

            console.log(`\nGeneration ${i + 1} of ${generations}`);

            if (i < generations - 1) {
                await sleep(delay);
            }

            if (i < generations - 1) {
                this.gameService.nextGeneration();

                if (this.gameService.isDeadGeneration()) {
                    console.log('All cells are OFF. Stopping simulation.');
                    break;
                }
            }
        }

        console.log('\nSimulation completed. Ready for more CLI commands...');
    }

    private showHelp(): void {
        console.clear();
        console.log('=== Brian\'s Brain Game - Help ===\n');

        console.log('COMMANDS:');
        console.log('  init <width> <height>    - Initialize random board');
        console.log('                             Example: init 20 15');
        console.log('                             Limits: 1-100 for both width and height\n');

        console.log('  load <file>              - Load board from text file');
        console.log('                             Example: load patterns/sample.txt');
        console.log('                             Only .txt files supported\n');

        console.log('  export <file>            - Export current board to text file');
        console.log('                             Example: export saved/my-pattern.txt');
        console.log('                             Only .txt files supported\n');

        console.log('  step                     - Execute one generation');
        console.log('                             Advances the simulation by one step\n');

        console.log('  run [generations] [delay]- Run simulation');
        console.log('                             Example: run 50 500');
        console.log('                             Defaults: 100 generations, 500ms delay');
        console.log('                             Limits: 1-10,000 generations, 0-60,000ms delay\n');

        console.log('  help                     - Show this help message\n');

        console.log('  exit                     - Exit the application\n');

        console.log('CELL STATES:');
        console.log('  O = ON (living cell)');
        console.log('  . = DYING (transitioning cell)');
        console.log('    = OFF (dead cell)\n');

        console.log('BRIAN\'S BRAIN RULES:');
        console.log('  1. ON cells become DYING in the next generation');
        console.log('  2. DYING cells become OFF in the next generation');
        console.log('  3. OFF cells become ON if exactly 2 neighbors are ON\n');

        console.log('PATTERN FILE FORMAT:');
        console.log('  Text file with numbers: 0=OFF, 1=ON, 2=DYING');
        console.log('  Example:');
        console.log('    000');
        console.log('    210');
        console.log('    222\n');

        console.log('Waiting for CLI commands...');
    }
}