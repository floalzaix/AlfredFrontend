/**
 * Wrapper for all errors coming from the backend.
 * 
 * This class is meant to be used to display errors
 * to the user in a generic way. With a title and a detail
 * to be easily used in the Prime's toast component.
 * 
 * @param title - The title of the error.
 * @param detail - The detail of the error.
 */
export class ApiError {
    public readonly title: string;
    public detail: string;

    //
    //   Constructors
    //
    
    constructor();
    constructor(title: string, detail: string);

    constructor(
        title: string = "Erreur inattendue !",
        detail: string = "Une erreur inattendue est survenue. " +
            "Veuillez réessayer plus tard."
    ) {
        this.title = title;
        this.detail = detail;
    }
}

/**
 * This class is meant to be used to display validation
 * to the user, so every error that touches the user
 * entry into the app that doesn't pass validation test
 * of the backend (status code 400).
 * 
 * @param title - The title of the error.
 * @param detail - The detail of the error.
 * @param errors - The errors from the backend.
 */
export class ValidationError extends ApiError {
    private readonly errors: Record<string, string[]>;

    //
    //   Constructor
    //
    
    constructor(errors: Record<string, string[]>) {
        super("Entrée invalide !", "");
        this.errors = errors;
        this.detail = this.getErrors();
    }
    
    //
    //   Methods
    //
    
    /**
     * Groups the errors from a validation error into one string
     * that is easy to display to the user.
     * 
     * @returns A string containing the validation errors
     */
    private getErrors(): string {
        let errors = '';
        for (const [_, value] of Object.entries(this.errors)) {
            errors += "- ";
            errors += value.join('\n - ');
            errors += '\n';
        }
        return errors;
    }
}