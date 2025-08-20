import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Position {
  x: number;
  y: number;
}

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game-board.component.html',
  styleUrls: ['./game-board.component.scss']
})
export class GameBoardComponent implements OnInit, OnDestroy {
  readonly BOARD_SIZE = 20;
  readonly INITIAL_SNAKE: Position[] = [{x: 10, y: 10}];
  readonly INITIAL_FOOD: Position = {x: 5, y: 5};
  readonly INITIAL_DIRECTION: Position = {x: 1, y: 0}; // 初始向右移动

  // 游戏速度控制（毫秒）- 数值越小速度越快
  public gameSpeed = 150; // 默认速度

  snake: Position[] = [...this.INITIAL_SNAKE];
  food: Position = {...this.INITIAL_FOOD};
  direction: Position = {...this.INITIAL_DIRECTION};
  gameOver = false;
  score = 0;
  gameStarted = false;
  gameLoop: any;

  get totalCells(): number[] {
    return Array.from({length: this.BOARD_SIZE * this.BOARD_SIZE}, (_, i) => i);
  }

  ngOnInit() {
    this.startGameLoop();
  }

  ngOnDestroy() {
    if (this.gameLoop) {
      clearInterval(this.gameLoop);
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyPress(event: KeyboardEvent) {
    if (!this.gameStarted && event.key === ' ') {
      this.startGame();
      event.preventDefault();
      return;
    }

    if (this.gameOver) return;

    switch (event.key) {
      case 'ArrowUp':
        // 向上移动：y坐标减少
        if (this.direction.y !== 1) { // 防止直接反向
          this.direction = {x: 0, y: -1};
        }
        break;
      case 'ArrowDown':
        // 向下移动：y坐标增加
        if (this.direction.y !== -1) { // 防止直接反向
          this.direction = {x: 0, y: 1};
        }
        break;
      case 'ArrowLeft':
        // 向左移动：x坐标减少
        if (this.direction.x !== 1) { // 防止直接反向
          this.direction = {x: -1, y: 0};
        }
        break;
      case 'ArrowRight':
        // 向右移动：x坐标增加
        if (this.direction.x !== -1) { // 防止直接反向
          this.direction = {x: 1, y: 0};
        }
        break;
    }
    event.preventDefault();
  }

  startGame() {
    this.snake = [...this.INITIAL_SNAKE];
    this.food = {...this.INITIAL_FOOD};
    this.direction = {...this.INITIAL_DIRECTION};
    this.gameOver = false;
    this.score = 0;
    this.gameStarted = true;
  }

  private startGameLoop() {
    this.gameLoop = setInterval(() => {
      this.moveSnake();
    }, this.gameSpeed); // 使用可调节的速度
  }

  // 设置游戏速度的方法
  setGameSpeed(speed: 'slow' | 'normal' | 'fast') {
    switch(speed) {
      case 'slow':
        this.gameSpeed = 250; // 慢速
        break;
      case 'normal':
        this.gameSpeed = 150; // 正常速度
        break;
      case 'fast':
        this.gameSpeed = 80;  // 快速
        break;
    }

    // 如果游戏正在运行，重新启动游戏循环
    if (this.gameStarted && !this.gameOver) {
      clearInterval(this.gameLoop);
      this.startGameLoop();
    }
  }

  private moveSnake() {
    if (this.gameOver || !this.gameStarted) return;

    const newSnake = [...this.snake];
    const head = {...newSnake[0]};

    head.x += this.direction.x;
    head.y += this.direction.y;

    // 检查边界碰撞
    if (head.x < 0 || head.x >= this.BOARD_SIZE || head.y < 0 || head.y >= this.BOARD_SIZE) {
      this.gameOver = true;
      return;
    }

    // 检查自己碰撞
    if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
      this.gameOver = true;
      return;
    }

    newSnake.unshift(head);

    // 检查是否吃到食物
    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.generateFood();
    } else {
      newSnake.pop();
    }

    this.snake = newSnake;
  }

  private generateFood() {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * this.BOARD_SIZE),
        y: Math.floor(Math.random() * this.BOARD_SIZE)
      };
    } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));

    this.food = newFood;
  }

  getCellClass(index: number): string {
    const y = Math.floor(index / this.BOARD_SIZE);  // 行号 (y坐标)
    const x = index % this.BOARD_SIZE;              // 列号 (x坐标)

    // 检查是否是蛇头
    if (this.snake.length > 0 && this.snake[0].x === x && this.snake[0].y === y) {
      return 'snake-head';
    }

    // 检查是否是蛇身
    if (this.snake.some((segment, i) => i > 0 && segment.x === x && segment.y === y)) {
      return 'snake-body';
    }

    // 检查是否是食物
    if (this.food.x === x && this.food.y === y) {
      return 'food';
    }

    return ''; // 空白单元格
  }
}
