import { inject, Injectable } from '@angular/core';
import { AsyncHttpClient } from '../../core/services/async-http-client';
import { map, Observable, throwError } from 'rxjs';
import { User, UserSchema } from '../../core/models/user';
import { LoginDto, LoginDtoSchema } from './login.dto';
import { ApiError } from '../../core/models/error';

@Injectable({ providedIn: "root" })
export class AuthService {
    //
    //   Interfaces
    //
    
    private readonly httpClient = inject(AsyncHttpClient);    

    //
    //   Methods
    //
    
    public login(
        {email, password}: {
        email: string,
        password: string
    }): Observable<void> {
        //
        //   Preparing the observable
        //
        
        const observable = this.httpClient.post<LoginDto>({
            endpoint: '/auth/login',
            json: {
                email,
                password
            }
        }).pipe(
            map(this.setAccessToken)
        )

        return observable;
    };

    public register(
        {username, email, password, confirmPassword}: {
        username: string,
        email: string,
        password: string,
        confirmPassword: string
    }): Observable<void> {
        //
        //   Validating the passwords
        //
        
        if (password !== confirmPassword) {
            return throwError(() => new ApiError(
                'Mot de passe invalide',
                'Les mots de passe ne correspondent pas.'
            ));
        }

        //
        //   Preparing the observable
        //
        
        const observable = this.httpClient.post<LoginDto>({
            endpoint: '/auth/register',
            json: {
                username,
                email,
                password
            }
        }).pipe(
            map(this.setAccessToken)
        )

        return observable;
    }

    private setAccessToken(response: any) {
        const loginDto = LoginDtoSchema.parse(response);

        localStorage.setItem('access_token', loginDto.access_token);
    }

    public getUser(): Observable<User> {
        //
        //   Verifying the existing access token
        //
        
        if (!localStorage.getItem('access_token')) {
            throw new Error('No access token found !');
        }

        //
        //   Preparing the observable
        //

        return this.httpClient.get<User>('/auth/me').pipe(
            map((response) => UserSchema.parse(response))
        );
    }
}
