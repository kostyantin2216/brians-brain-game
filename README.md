# Brian's Brain Game

A TypeScript NestJS standalone service implementing the Brian's Brain cellular automaton with a comprehensive CLI interface.

## About Brian's Brain

Brian's Brain is a cellular automaton similar to Conway's Game of Life, but with three states:
- **OFF (0)**: Dead/inactive cell (displayed as space)
- **ON (1)**: Living/firing cell (displayed as `O`)
- **DYING (2)**: Dying/refractory cell (displayed as `.`)

### Rules
1. A cell that is ON becomes DYING in the next generation
2. A cell that is DYING becomes OFF in the next generation
3. A cell that is OFF becomes ON if exactly two of its eight neighbors are ON

## Features

- ✅ **Interactive CLI Interface** - Full command-line control
- ✅ **Random Board Generation** - Create boards with random initial states
- ✅ **Pattern File Loading** - Load custom patterns from text files
- ✅ **Board Export** - Save current board state to text files
- ✅ **Animated Simulations** - Watch evolution with customizable speed
- ✅ **Auto-extinction Detection** - Simulation stops when all cells die
- ✅ **Input Validation** - Comprehensive error checking and user guidance
- ✅ **Visual Board Display** - Clean bordered output with symbolic representation
- ✅ **Flexible Architecture** - Interface-based design with factory patterns

## Installation

```bash
npm install
```

## Development

```bash
# Start in development mode
npm run start:dev

# Build the project
npm run build

# Start production build
npm start
```

## Usage

The application provides a comprehensive CLI interface with the following commands:

### Commands

- `init <width> <height>` - Initialize random board with specified dimensions (1-100)
- `load <file>` - Load board pattern from text file (.txt files only)
- `export <file>` - Export current board state to text file (.txt files only)
- `step` - Execute one generation and display the result
- `run [generations] [delay]` - Run animated simulation
  - `generations`: Number of generations (default: 100, max: 10,000)
  - `delay`: Delay between generations in milliseconds (default: 1000ms, max: 60,000ms)
- `help` - Show detailed help information
- `exit` - Exit the application

### Examples

```bash
# Initialize a 20x15 random board
init 20 15

# Load a pattern from file
load ./patterns/oscillator.txt

# Export current board to file
export ./saved/my-pattern.txt

# Run simulation for 50 generations with 500ms delay
run 50 500

# Execute one step at a time
step

# Get help
help
```

### Pattern Files

Create text files with numeric patterns:
- `0` = OFF (dead cell)
- `1` = ON (living cell)  
- `2` = DYING (dying cell)

Example pattern file:
```
000
210
222
```

### Included Patterns

- `patterns/sample.txt` - Basic 3x3 pattern
- `patterns/line.txt` - Horizontal line pattern
- `patterns/oscillator.txt` - Vertical oscillator
- `patterns/checkerboard.txt` - Alternating pattern
- `patterns/double-oscillator.txt` - Two block pattern
- `patterns/blocks.txt` - Offset block pattern

## Project Structure

```
src/
├── main.ts                           # Application entry point
├── app.module.ts                     # Root module with dependency injection
├── cli/
│   └── cli.service.ts               # CLI interface and command processing
├── game/
│   ├── models/                      # Data models and interfaces
│   │   ├── cell-state.enum.ts       # Cell state enumeration
│   │   ├── cell.model.ts            # Cell model interface
│   │   ├── game-board.model.ts      # Game board model interface
│   │   ├── game-board-factory.interface.ts # Board factory contract
│   │   └── game-board-exporter.interface.ts # Board exporter contract
│   └── providers/                   # Game service layer
│       ├── game.service.ts          # Game service interface
│       └── impl/                    # Service implementations
│           ├── game.service-impl.ts # Game logic implementation
│           ├── random-game-board.factory.ts # Random board generator
│           ├── text-file-game-board.factory.ts # File-based board loader
│           └── text-file-game-board.exporter.ts # Text file board exporter
├── utils.ts                         # Utility functions
└── patterns/                        # Sample pattern files
    ├── sample.txt
    ├── oscillator.txt
    ├── checkerboard.txt
    └── ...
```

## Architecture

The project uses a clean architecture with:

- **Interface-based Design**: Services implement interfaces for flexibility
- **Factory Pattern**: Different board initialization strategies
- **Export Pattern**: Interface-based board export functionality
- **Dependency Injection**: NestJS DI container manages dependencies  
- **Input Validation**: Comprehensive validation with helpful error messages
- **Separation of Concerns**: Clear separation between CLI, game logic, and data models

## Implementation Features

### GameService Implementation
- ✅ `initializeBoard()` - Create boards using factory pattern
- ✅ `getBoard()` - Get current board state
- ✅ `nextGeneration()` - Apply Brian's Brain rules for evolution
- ✅ `isDeadGeneration()` - Detect simulation extinction
- ✅ `calculateNextCellState()` - Individual cell state transitions (private)
- ✅ `countLivingNeighbors()` - Count ON neighbors for rule application (private)
- ✅ `getNeighbors()` - Get all 8 neighbors with boundary checking (private)

### CliService Implementation  
- ✅ `processCommand()` - Parse and execute CLI commands with validation
- ✅ `displayBoard()` - Visual board representation with borders
- ✅ `runSimulation()` - Animated simulation with extinction detection
- ✅ `loadBoardFromFile()` - File loading with comprehensive validation
- ✅ `exportBoardToFile()` - Export current board state to text files
- ✅ `showHelp()` - Detailed help and documentation
- ✅ Input validation for all commands with helpful error messages
- ✅ Support for both relative and absolute file paths
- ✅ Board initialization validation for step/run/export commands

### Board Factory Pattern
- ✅ `GameBoardFactory` interface for initialization strategies
- ✅ `RandomGameBoardFactory` - Generate random initial states
- ✅ `TextFileGameBoardFactory` - Load patterns from text files
- ✅ Extensible design for additional initialization methods

### Board Export Pattern
- ✅ `GameBoardExporter` interface for export strategies
- ✅ `TextFileGameBoardExporter` - Export boards to text files
- ✅ Constructor-based file path configuration
- ✅ Extensible design for additional export formats

## Visual Output

The game displays boards with a clean bordered format:

```
Board (5x3):
---------
|O   . O|
|  .   .|
|    O  |
---------
```

Where:
- `O` = ON (living cells)
- `.` = DYING (transitioning cells) 
- ` ` = OFF (dead cells)
- Border made of `-` and `|` characters

## Linting

```bash
npm run lint
```