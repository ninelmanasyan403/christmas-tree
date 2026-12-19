(function () {
  function createMusic() {
    var ctx = null;
    var master = null;
    var timer = 0;
    var step = 0;
    var nextTime = 0;
    var beat = 0.34;
    var melody = [
      69, 73, 76, 73, 69, 66, 64, 66,
      69, 73, 76, 81, 78, 76, 73, 69,
      71, 69, 66, 64, 66, 69, 73, 71,
      69, 66, 62, 66, 69, 73, 66, 69
    ];
    var bass = [45, 45, 52, 52, 40, 40, 47, 47];

    function midi(note) {
      return 440 * Math.pow(2, (note - 69) / 12);
    }

    function bell(time, note, dur, volume) {
      var osc = ctx.createOscillator();
      var shine = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      shine.type = "sine";
      osc.frequency.setValueAtTime(midi(note), time);
      shine.frequency.setValueAtTime(midi(note) * 2.01, time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(volume, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      shine.connect(gain);
      gain.connect(master);
      osc.start(time);
      shine.start(time);
      osc.stop(time + dur + 0.04);
      shine.stop(time + dur + 0.04);
    }

    function low(time, note, dur) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(midi(note), time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.045, time + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(time);
      osc.stop(time + dur + 0.05);
    }

    function schedule() {
      var note;
      if (!ctx || ctx.state !== "running") return;
      while (nextTime < ctx.currentTime + 0.45) {
        note = melody[step % melody.length];
        bell(nextTime, note, beat * 1.15, 0.16);
        if (step % 2 === 0) bell(nextTime + beat * 0.5, note + 12, beat * 0.35, 0.04);
        if (step % 4 === 0) low(nextTime, bass[(step / 4) % bass.length], beat * 3.6);
        nextTime += beat;
        step += 1;
      }
    }

    function start() {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!ctx) {
        ctx = new AudioCtx();
        master = ctx.createGain();
        master.gain.setValueAtTime(0.0001, ctx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.13, ctx.currentTime + 0.9);
        master.connect(ctx.destination);
        nextTime = ctx.currentTime + 0.08;
        timer = setInterval(schedule, 80);
      }
      if (ctx.state === "suspended") ctx.resume();
    }

    function stop() {
      if (ctx && ctx.state === "running") ctx.suspend();
    }

    return { start: start, stop: stop };
  }

  window.createTreeMusic = createMusic;
})();
