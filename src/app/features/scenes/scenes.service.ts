import { inject, Service } from "@angular/core";
import { map, Observable } from "rxjs";
import { AsyncHttpClient } from "../../core/services/async-http-client";
import {
  SaveScene,
  SaveSceneSchema,
  Scene,
  SceneApplyResult,
  SceneApplyResultSchema,
  SceneListSchema,
  SceneSchema,
} from "./scene.dto";

/**
 * Scenes of a household (ROU-10).
 *
 * Members list, preview and apply; admins create, edit and delete
 * (the API answers 403 otherwise). Colors are always computed by the
 * API, so the preview matches what the lights receive.
 */
@Service()
export class ScenesService {
  //
  //   Interfaces
  //

  private readonly httpClient = inject(AsyncHttpClient);

  //
  //   Methods
  //

  public getScenes(householdId: string): Observable<Scene[]> {
    return this.httpClient
      .get<unknown>(ScenesService.endpoint(householdId))
      .pipe(map((response) => SceneListSchema.parse(response)));
  }

  // Colors each light would get, without saving.
  public preview(householdId: string, scene: SaveScene): Observable<Scene> {
    const payload = SaveSceneSchema.parse(scene);
    return this.httpClient
      .post<unknown>({ endpoint: `${ScenesService.endpoint(householdId)}/preview`, json: payload })
      .pipe(map((response) => SceneSchema.parse(response)));
  }

  public saveScene(householdId: string, sceneId: string | null, scene: SaveScene): Observable<Scene> {
    const payload = SaveSceneSchema.parse(scene);
    const request = sceneId
      ? this.httpClient.put<unknown>({ endpoint: `${ScenesService.endpoint(householdId)}/${sceneId}`, json: payload })
      : this.httpClient.post<unknown>({ endpoint: ScenesService.endpoint(householdId), json: payload });
    return request.pipe(map((response) => SceneSchema.parse(response)));
  }

  public deleteScene(householdId: string, sceneId: string): Observable<void> {
    return this.httpClient.delete<void>(`${ScenesService.endpoint(householdId)}/${sceneId}`);
  }

  // Every light changes at once; one result per light.
  public apply(householdId: string, sceneId: string): Observable<SceneApplyResult> {
    return this.httpClient
      .post<unknown>({ endpoint: `${ScenesService.endpoint(householdId)}/${sceneId}/apply` })
      .pipe(map((response) => SceneApplyResultSchema.parse(response)));
  }

  //
  //   Static functions
  //

  private static endpoint(householdId: string): string {
    return `/households/${householdId}/scenes`;
  }
}
