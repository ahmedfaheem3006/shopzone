import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { tap } from 'rxjs';
import { User } from '../models/user.model';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const userId = localStorage.getItem('userId');

  if (userId) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${userId}`
      }
    });
  }
  
  return next(req).pipe(

    tap(event => {
      if (event instanceof HttpResponse) {

        const url = req.urlWithParams || req.url;
        
        if (url.includes('/users') && url.includes('email=') && url.includes('password=')) {

          const users = event.body as User[];

          if (users && Array.isArray(users) && users.length > 0) {
            const user = users[0];

            localStorage.setItem('userId', user.id.toString());
            localStorage.setItem('currentUser', JSON.stringify(user));
          }
        }
      }
    })
  );
};