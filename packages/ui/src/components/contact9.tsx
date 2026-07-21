'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Building, ChevronRight, LoaderIcon, Mail, Phone } from 'lucide-react';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Field,
    FieldError,
    FieldGroup,
    FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

const contactMethods = [
    {
        icon: Mail,
        title: 'Email',
        description:
            'Have a question or need help? Drop us an email, and we&apos;ll respond within 24 hours.',
        contact: 'hello@relative.io',
    },
    {
        icon: Phone,
        title: 'Phone',
        description:
            'Prefer to chat? Give us a call Monday–Friday, 9 AM–5 PM (PST).',
        contact: '+1 (123) 456-7890',
    },
    {
        icon: Building,
        title: 'Office',
        description:
            'Stop by our office @ 123 Productivity Ave, San Francisco, CA 94105',
        contact: (
            <a
                href="#"
                className="inline-flex items-center gap-1 text-sm font-medium text-foreground hover:underline"
            >
                Get Directions
                <ChevronRight className="size-4" />
            </a>
        ),
    },
];

const contactFormSchema = z.object({
    name: z.string().min(1, 'Name is required'),
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Please enter a valid email'),
    message: z.string().min(1, 'Message is required'),
    agreeToTerms: z.literal(true, {
        errorMap: () => ({ message: 'You must accept the terms' }),
    }),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

interface Contact9Props {
    className?: string;
    onSubmit?: (data: ContactFormData) => Promise<void>;
}

const Contact9 = ({ className, onSubmit }: Contact9Props) => {
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [showSuccess, setShowSuccess] = useState(false);

    const form = useForm<ContactFormData>({
        resolver: zodResolver(contactFormSchema),
        mode: 'onSubmit',
        reValidateMode: 'onSubmit',
        defaultValues: {
            name: '',
            email: '',
            message: '',
            agreeToTerms: undefined,
        },
    });

    const handleFormSubmit = async (data: ContactFormData) => {
        try {
            if (onSubmit) {
                await onSubmit(data);
            } else {
                console.log('Form submitted:', data);
                await new Promise((resolve) => setTimeout(resolve, 1000));
            }
            setIsSubmitted(true);
            setShowSuccess(true);
            form.reset();
            setTimeout(() => setShowSuccess(false), 4500);
            setTimeout(() => setIsSubmitted(false), 5000);
        } catch {
            form.setError('root', {
                message: 'Something went wrong. Please try again.',
            });
        }
    };

    return (
        <section className={cn('py-32', className)}>
            <div className="container">
                <div className="flex flex-col gap-6 py-4 lg:py-8">
                    <Badge
                        variant="outline"
                        className="w-fit gap-1 bg-card px-3 text-sm font-normal tracking-tight shadow-sm"
                    >
                        <Mail className="size-4" />
                        <span>Reach Out</span>
                    </Badge>
                    <h2 className="text-3xl leading-tight tracking-tight md:text-4xl lg:text-6xl">
                        Get in Touch
                    </h2>
                    <p className="max-w-[600px] tracking-[-0.32px] text-muted-foreground">
                        We're here to help—reach out with any questions or
                        feedback.
                    </p>
                </div>

                <div className="flex justify-between gap-10 py-12 max-md:flex-col">
                    <form
                        onSubmit={form.handleSubmit(handleFormSubmit)}
                        className="flex flex-1 flex-col"
                    >
                        {isSubmitted && (
                            <div
                                className={cn(
                                    'mb-6 rounded-lg border border-green-500/20 bg-green-500/10 p-4 text-center transition-opacity duration-500',
                                    showSuccess ? 'opacity-100' : 'opacity-0',
                                )}
                            >
                                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                                    Thank you! We'll be in touch soon.
                                </p>
                            </div>
                        )}

                        <FieldGroup>
                            <Controller
                                control={form.control}
                                name="name"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Name{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            aria-invalid={fieldState.invalid}
                                            className="border-border bg-card"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError
                                                errors={[fieldState.error]}
                                            />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="email"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Email{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </FieldLabel>
                                        <Input
                                            {...field}
                                            id={field.name}
                                            type="email"
                                            aria-invalid={fieldState.invalid}
                                            className="border-border bg-card"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError
                                                errors={[fieldState.error]}
                                            />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="message"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor={field.name}>
                                            Message{' '}
                                            <span className="text-destructive">
                                                *
                                            </span>
                                        </FieldLabel>
                                        <Textarea
                                            {...field}
                                            id={field.name}
                                            aria-invalid={fieldState.invalid}
                                            placeholder="Type Your Message..."
                                            rows={4}
                                            className="border-border bg-card"
                                        />
                                        {fieldState.invalid && (
                                            <FieldError
                                                errors={[fieldState.error]}
                                            />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                control={form.control}
                                name="agreeToTerms"
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <div className="flex items-center space-x-2">
                                            <Checkbox
                                                id={field.name}
                                                checked={field.value}
                                                onCheckedChange={field.onChange}
                                                aria-invalid={
                                                    fieldState.invalid
                                                }
                                            />
                                            <label
                                                htmlFor={field.name}
                                                className="text-sm font-normal peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                                            >
                                                I accept the{' '}
                                                <a
                                                    href="/terms"
                                                    className="underline"
                                                >
                                                    Terms
                                                </a>
                                            </label>
                                        </div>
                                        {fieldState.invalid && (
                                            <FieldError
                                                errors={[fieldState.error]}
                                            />
                                        )}
                                    </Field>
                                )}
                            />

                            {form.formState.errors.root && (
                                <p className="text-sm text-destructive">
                                    {form.formState.errors.root.message}
                                </p>
                            )}

                            <Button
                                type="submit"
                                disabled={form.formState.isSubmitting}
                            >
                                {form.formState.isSubmitting ? (
                                    <>
                                        <LoaderIcon className="mr-2 size-4 animate-spin" />
                                        Submitting...
                                    </>
                                ) : (
                                    'Submit'
                                )}
                            </Button>
                        </FieldGroup>
                    </form>

                    <div className="grid flex-1 gap-6 self-start lg:grid-cols-2">
                        {contactMethods.map((method, index) => (
                            <div key={index} className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <method.icon className="size-5" />
                                    <h3 className="text-2xl tracking-[-0.96px]">
                                        {method.title}
                                    </h3>
                                </div>
                                <div className="space-y-2 tracking-[-0.32px]">
                                    <p className="text-sm text-muted-foreground">
                                        {method.description}
                                    </p>
                                    <div className="text-sm text-muted-foreground">
                                        {method.contact}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export { Contact9 };
