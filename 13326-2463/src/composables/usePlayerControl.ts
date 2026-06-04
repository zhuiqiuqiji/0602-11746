import { onMounted, onUnmounted } from 'vue';
import { Direction } from '@/constants/gameConfig';
import { useGameStore } from '@/stores/gameStore';

let keyListenerRegistered = false;

export const useKeyboardControl = () => {
  const gameStore = useGameStore();

  const handleKeyDown = (event: KeyboardEvent) => {
    if (gameStore.status !== 'playing') return;

    let dx = 0;
    let dy = 0;
    let direction: Direction | null = null;

    switch (event.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        dy = -1;
        direction = Direction.UP;
        event.preventDefault();
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        dy = 1;
        direction = Direction.DOWN;
        event.preventDefault();
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        dx = -1;
        direction = Direction.LEFT;
        event.preventDefault();
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        dx = 1;
        direction = Direction.RIGHT;
        event.preventDefault();
        break;
      case 'Escape':
        if (gameStore.leaveConfirm) {
          gameStore.confirmLeave(false);
        }
        break;
      case 'Enter':
      case ' ':
        if (gameStore.leaveConfirm) {
          gameStore.confirmLeave(true);
        }
        break;
    }

    if (direction !== null) {
      gameStore.movePlayer(dx, dy, direction);
    }
  };

  onMounted(() => {
    if (!keyListenerRegistered) {
      keyListenerRegistered = true;
      window.addEventListener('keydown', handleKeyDown);
    }
  });

  onUnmounted(() => {
    if (keyListenerRegistered) {
      keyListenerRegistered = false;
      window.removeEventListener('keydown', handleKeyDown);
    }
  });
};

export const usePlayerControl = () => {
  const gameStore = useGameStore();

  const handleDirectionClick = (direction: Direction) => {
    if (gameStore.status !== 'playing') return;
    if (gameStore.leaveConfirm) return;

    let dx = 0;
    let dy = 0;

    switch (direction) {
      case Direction.UP:
        dy = -1;
        break;
      case Direction.DOWN:
        dy = 1;
        break;
      case Direction.LEFT:
        dx = -1;
        break;
      case Direction.RIGHT:
        dx = 1;
        break;
    }

    gameStore.movePlayer(dx, dy, direction);
  };

  return {
    handleDirectionClick,
  };
};
