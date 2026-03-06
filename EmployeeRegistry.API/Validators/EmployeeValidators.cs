using FluentValidation;
using EmployeeRegistry.API.DTOs;

namespace EmployeeRegistry.API.Validators;

public class CreateEmployeeValidator : AbstractValidator<CreateEmployeeDto>
{
    public CreateEmployeeValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100);

        RuleFor(x => x.NID)
            .NotEmpty().WithMessage("NID is required.")
            .Must(nid => nid.Length == 10 || nid.Length == 17)
            .WithMessage("NID must be exactly 10 or 17 digits.")
            .Matches(@"^\d+$").WithMessage("NID must contain only digits.");

        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Phone is required.")
            .Matches(@"^(\+880|01)\d{9}$")
            .WithMessage("Phone must be valid BD format (start with +880 or 01, followed by 9 digits).");

        RuleFor(x => x.Department)
            .NotEmpty().WithMessage("Department is required.")
            .MaximumLength(50);

        RuleFor(x => x.BasicSalary)
            .GreaterThan(0).WithMessage("Salary must be greater than 0.");

        When(x => x.Spouse != null, () =>
        {
            RuleFor(x => x.Spouse!.Name)
                .NotEmpty().WithMessage("Spouse name is required.");
            RuleFor(x => x.Spouse!.NID)
                .Must(nid => nid.Length == 10 || nid.Length == 17)
                .WithMessage("Spouse NID must be exactly 10 or 17 digits.")
                .Matches(@"^\d+$").WithMessage("Spouse NID must contain only digits.");
        });

        When(x => x.Children != null && x.Children.Any(), () =>
        {
            RuleForEach(x => x.Children).ChildRules(child =>
            {
                child.RuleFor(c => c.Name).NotEmpty().WithMessage("Child name is required.");
                child.RuleFor(c => c.DateOfBirth)
                    .LessThan(DateTime.UtcNow).WithMessage("Child date of birth must be in the past.");
            });
        });
    }
}

public class UpdateEmployeeValidator : AbstractValidator<UpdateEmployeeDto>
{
    public UpdateEmployeeValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .MaximumLength(100);

        RuleFor(x => x.NID)
            .NotEmpty().WithMessage("NID is required.")
            .Must(nid => nid.Length == 10 || nid.Length == 17)
            .WithMessage("NID must be exactly 10 or 17 digits.")
            .Matches(@"^\d+$").WithMessage("NID must contain only digits.");

        RuleFor(x => x.Phone)
            .NotEmpty().WithMessage("Phone is required.")
            .Matches(@"^(\+880|01)\d{9}$")
            .WithMessage("Phone must be valid BD format (start with +880 or 01, followed by 9 digits).");

        RuleFor(x => x.Department)
            .NotEmpty().WithMessage("Department is required.")
            .MaximumLength(50);

        RuleFor(x => x.BasicSalary)
            .GreaterThan(0).WithMessage("Salary must be greater than 0.");

        When(x => x.Spouse != null, () =>
        {
            RuleFor(x => x.Spouse!.Name)
                .NotEmpty().WithMessage("Spouse name is required.");
            RuleFor(x => x.Spouse!.NID)
                .Must(nid => nid.Length == 10 || nid.Length == 17)
                .WithMessage("Spouse NID must be exactly 10 or 17 digits.")
                .Matches(@"^\d+$").WithMessage("Spouse NID must contain only digits.");
        });

        When(x => x.Children != null && x.Children.Any(), () =>
        {
            RuleForEach(x => x.Children).ChildRules(child =>
            {
                child.RuleFor(c => c.Name).NotEmpty().WithMessage("Child name is required.");
                child.RuleFor(c => c.DateOfBirth)
                    .LessThan(DateTime.UtcNow).WithMessage("Child date of birth must be in the past.");
            });
        });
    }
}
