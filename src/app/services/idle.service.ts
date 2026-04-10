import { Injectable, NgZone } from "@angular/core";
import { fromEvent, merge, timer, Subject } from "rxjs";
import { filter, startWith, switchMap, tap } from "rxjs/operators";

@Injectable({
    providedIn: "root",
})
export class IdleService {
    private idle$ = new Subject<void>();

    public stop = false;
    public _dialogSubscribed = false;
    private isWatching = false;
    // inactivity timeout in ms
    private idleTime = 3* 60 * 1000; // 3 min

    constructor(private ngZone: NgZone) {}

    startWatching() {
        if (this.isWatching) return;
        this.isWatching = true;

        const activityEvents = merge(
            fromEvent(window, "mousemove"),
            fromEvent(window, "keydown"),
            fromEvent(window, "click"),
            fromEvent(window, "scroll"),
        );

        this.ngZone.runOutsideAngular(() => {
            activityEvents
                .pipe(
                    startWith(null),
                    filter(() => !this.stop),
                    // reset timer on every activity
                    switchMap(() => timer(this.idleTime)),
                    tap(() =>
                        this.ngZone.run(() => {
                            this.idle$.next();
                        }),
                    ),
                )
                .subscribe();
        });
    }

    onIdle() {
        return this.idle$.asObservable();
    }
}
