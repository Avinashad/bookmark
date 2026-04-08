import { Routes } from '@angular/router';
import { OverviewComponent } from './pages/overview/overview';
import { ResultsComponent } from './pages/results/results';

export const routes: Routes = [
    {
        path: '', component: OverviewComponent
    },
    {
        path:'results', component: ResultsComponent
    },
    { path: '**', redirectTo: '' }
];
