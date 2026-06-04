<template>
  <div class="absolute bottom-0 left-0 right-0 pointer-events-none" :style="{ zIndex: 20 }">
    <div class="flex justify-between items-end px-6 pb-3">
      <div class="text-[10px] space-y-0.5" style="font-family: 'Press Start 2P', monospace; color: #FF664488;">
        <div>W/A/S/D + J/K/L/U</div>
        <div>SD+Punch = Special</div>
        <div>SDSD+Punch = Super</div>
      </div>
      <div class="text-[10px] space-y-0.5 text-right" style="font-family: 'Press Start 2P', monospace; color: #6644FF88;">
        <div>Arrows + Numpad 1/2/3/4</div>
        <div>Down+Fwd+Punch = Special</div>
        <div>Super when MAX</div>
      </div>
    </div>
  </div>
</template>
