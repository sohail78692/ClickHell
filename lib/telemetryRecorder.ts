import { RunTelemetry, TelemetryEvent, TelemetryPoint } from '@/types/game';

export class TelemetryRecorder {
  private startTime: number = 0;
  private endTime: number = 0;
  private points: TelemetryPoint[] = [];
  private events: TelemetryEvent[] = [];
  private lastRecordTime: number = 0;
  private totalDistancePx: number = 0;
  private lastAbsPos: { x: number; y: number } | null = null;
  private hesitationEvents: number = 0;
  private isRecording: boolean = false;

  public start(): void {
    this.startTime = Date.now();
    this.points = [];
    this.events = [];
    this.totalDistancePx = 0;
    this.lastAbsPos = null;
    this.hesitationEvents = 0;
    this.isRecording = true;
  }

  public recordMove(
    clientX: number,
    clientY: number,
    containerRect: DOMRect
  ): void {
    if (!this.isRecording) return;
    const now = Date.now();

    // Calculate relative ratios
    const relX = Math.max(0, Math.min(1, (clientX - containerRect.left) / containerRect.width));
    const relY = Math.max(0, Math.min(1, (clientY - containerRect.top) / containerRect.height));
    const offsetMs = now - this.startTime;

    // Measure Euclidean distance
    if (this.lastAbsPos) {
      const dist = Math.hypot(clientX - this.lastAbsPos.x, clientY - this.lastAbsPos.y);
      this.totalDistancePx += dist;

      // Hesitation detection (very tiny movement over time)
      if (dist < 4 && now - this.lastRecordTime > 250) {
        this.hesitationEvents += 1;
      }
    }
    this.lastAbsPos = { x: clientX, y: clientY };

    // Throttle frame recording to ~30ms
    if (now - this.lastRecordTime >= 30) {
      this.points.push({ xRatio: relX, yRatio: relY, t: offsetMs });
      this.lastRecordTime = now;
    }
  }

  public recordEvent(
    type: TelemetryEvent['type'],
    clientX: number,
    clientY: number,
    containerRect: DOMRect,
    label?: string
  ): void {
    if (!this.isRecording) return;
    const now = Date.now();
    const relX = Math.max(0, Math.min(1, (clientX - containerRect.left) / containerRect.width));
    const relY = Math.max(0, Math.min(1, (clientY - containerRect.top) / containerRect.height));
    const offsetMs = now - this.startTime;

    this.events.push({
      xRatio: relX,
      yRatio: relY,
      t: offsetMs,
      type,
      label,
    });
  }

  public stop(won: boolean, reason?: string): RunTelemetry {
    this.isRecording = false;
    this.endTime = Date.now();
    const durationSec = Math.max(1, (this.endTime - this.startTime) / 1000);
    const avgSpeed = Math.round(this.totalDistancePx / durationSec);

    // Generate tactical diagnosis
    let diagnosis = '';
    if (won) {
      diagnosis = `SURVIVAL CONFIRMED: Traversed ${Math.round(this.totalDistancePx)}px with high tracking accuracy (${avgSpeed} px/s avg velocity).`;
    } else {
      const fakeEvent = this.events.find((e) => e.type === 'fake' || e.type === 'fatal');
      if (fakeEvent) {
        diagnosis = `FATAL ERROR: Decoy trap activated at T+${(fakeEvent.t / 1000).toFixed(1)}s (${fakeEvent.label || 'Trap Triggered'}).`;
      } else if (this.hesitationEvents > 5) {
        diagnosis = `TACTICAL DEFICIT: High hesitation index (${this.hesitationEvents} stalls). Interface outpaced decision loop.`;
      } else {
        diagnosis = `TEMPORAL COLLAPSE: Clock expired before target acquisition was finalized (${reason || 'Time ran out'}).`;
      }
    }

    return {
      startTime: this.startTime,
      endTime: this.endTime,
      totalDistancePx: Math.round(this.totalDistancePx),
      averageSpeedPxPerSec: avgSpeed,
      hesitationScore: this.hesitationEvents,
      points: this.points,
      events: this.events,
      diagnosis,
    };
  }
}
