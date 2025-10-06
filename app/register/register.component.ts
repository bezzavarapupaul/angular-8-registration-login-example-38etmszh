import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { first } from 'rxjs/operators';
import { AlertService, UserService, AuthenticationService } from '../_services';

@Component({ templateUrl: 'register.component.html' })
export class RegisterComponent implements OnInit {
    registerForm!: FormGroup;
    loading = false;
    submitted = false;

    countries = ['India', 'USA', 'UK'];
    states = ['Andhra Pradesh', 'Telangana', 'Karnataka'];
    cities = ['Vijayawada', 'Hyderabad', 'Bangalore'];

    constructor(
        private formBuilder: FormBuilder,
        private router: Router,
        private authenticationService: AuthenticationService,
        private userService: UserService,
        private alertService: AlertService
    ) {
        if (this.authenticationService.currentUserValue) {
            this.router.navigate(['/']);
        }
    }

    ngOnInit() {
        this.registerForm = this.formBuilder.group(
            {
                fullName: ['', [Validators.required, Validators.minLength(3)]],
                email: ['', [Validators.required, Validators.email]],
                dob: ['', Validators.required],
                country: ['', Validators.required],
                state: ['', Validators.required],
                city: ['', Validators.required],
                address: ['', Validators.required],
                phone: [
                    '',
                    [
                        Validators.required,
                        Validators.pattern(/^[0-9]{10,15}$/),
                    ],
                ],
                password: [
                    '',
                    [
                        Validators.required,
                        Validators.minLength(8),
                        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]+$/),
                    ],
                ],
                confirmPassword: ['', Validators.required],
            },
            {
                validator: this.mustMatch('password', 'confirmPassword'),
            }
        );
    }

    // convenience getter for easy access to form fields
    get f() {
        return this.registerForm.controls;
    }

    // Custom Validator: Password Match
    mustMatch(password: string, confirmPassword: string) {
        return (formGroup: FormGroup) => {
            const passControl = formGroup.controls[password];
            const confirmControl = formGroup.controls[confirmPassword];
            if (confirmControl.errors && !confirmControl.errors['mustMatch']) {
                return;
            }
            if (passControl.value !== confirmControl.value) {
                confirmControl.setErrors({ mustMatch: true });
            } else {
                confirmControl.setErrors(null);
            }
        };
    }

    onSubmit() {
        this.submitted = true;

        if (this.registerForm.invalid) {
            return;
        }

        this.loading = true;
        this.userService
            .register(this.registerForm.value)
            .pipe(first())
            .subscribe(
                (data) => {
                    this.alertService.success('Registration successful', true);
                    this.router.navigate(['/login']);
                },
                (error) => {
                    this.alertService.error(error);
                    this.loading = false;
                }
            );
    }
}
