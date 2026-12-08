import { inject, Service } from "@angular/core";
import { map, Observable } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  Routine,
  RoutineListSchema,
  RoutineRun,
  RoutineRunListSchema,
  RoutineRunSchema,
  RoutineSchema,
  SaveRoutine,
  SaveRoutineSchema,
} from "./routine.dto";

/**
 * Routines of a household (ROU-01 to ROU-09).
 *
 * Members list, run and read the history; admins create, edit,
 * delete and enable / disable (the API answers 403 otherwise).
 */
@Service()
export class RoutinesService {
  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

  // ROU-02
  public getRoutines(householdId: string): Observable<Routine[]> {
    return this.httpClient
      .get<unknown>(RoutinesService.endpoint(householdId))
      .pipe(map((response) => RoutineListSchema.parse(response)));
  }

  // ROU-01 (id null) / ROU-05
  public saveRoutine(householdId: string, routineId: string | null, routine: SaveRoutine): Observable<Routine> {
    const payload = SaveRoutineSchema.parse(routine);
    const request = routineId
      ? this.httpClient.put<unknown>({ endpoint: `${RoutinesService.endpoint(householdId)}/${routineId}`, json: payload })
      : this.httpClient.post<unknown>({ endpoint: RoutinesService.endpoint(householdId), json: payload });
    return request.pipe(map((response) => RoutineSchema.parse(response)));
  }

  // ROU-05
  public deleteRoutine(householdId: string, routineId: string): Observable<void> {
    return this.httpClient.delete<void>(`${RoutinesService.endpoint(householdId)}/${routineId}`);
  }

  // ROU-06
  public setEnabled(householdId: string, routineId: string, isEnabled: boolean): Observable<Routine> {
    return this.httpClient
      .patch<unknown>({ endpoint: `${RoutinesService.endpoint(householdId)}/${routineId}/status`, json: { isEnabled } })
      .pipe(map((response) => RoutineSchema.parse(response)));
  }

  // ROU-03: the run result (success or failures per action).
  public run(householdId: string, routineId: string): Observable<RoutineRun> {
    return this.httpClient
      .post<unknown>({ endpoint: `${RoutinesService.endpoint(householdId)}/${routineId}/run` })
      .pipe(map((response) => RoutineRunSchema.parse(response)));
  }

  // ROU-08
  public getRuns(householdId: string, routineId: string): Observable<RoutineRun[]> {
    return this.httpClient
      .get<unknown>(`${RoutinesService.endpoint(householdId)}/${routineId}/runs`)
      .pipe(map((response) => RoutineRunListSchema.parse(response)));
  }

  //
  //   Static functions
  //

  private static endpoint(householdId: string): string {
    return `/households/${householdId}/routines`;
  }
}
