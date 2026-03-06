namespace EmployeeRegistry.API.DTOs;

// --- Employee DTOs ---
public record EmployeeListDto(
    int Id,
    string Name,
    string NID,
    string Phone,
    string Department,
    decimal BasicSalary,
    bool HasSpouse,
    int ChildrenCount
);

public record EmployeeDetailDto(
    int Id,
    string Name,
    string NID,
    string Phone,
    string Department,
    decimal BasicSalary,
    SpouseDto? Spouse,
    List<ChildDto> Children
);

public record CreateEmployeeDto(
    string Name,
    string NID,
    string Phone,
    string Department,
    decimal BasicSalary,
    CreateSpouseDto? Spouse,
    List<CreateChildDto>? Children
);

public record UpdateEmployeeDto(
    string Name,
    string NID,
    string Phone,
    string Department,
    decimal BasicSalary,
    UpdateSpouseDto? Spouse,
    List<UpdateChildDto>? Children
);

// --- Spouse DTOs ---
public record SpouseDto(int Id, string Name, string NID);
public record CreateSpouseDto(string Name, string NID);
public record UpdateSpouseDto(string Name, string NID);

// --- Child DTOs ---
public record ChildDto(int Id, string Name, DateTime DateOfBirth);
public record CreateChildDto(string Name, DateTime DateOfBirth);
public record UpdateChildDto(int? Id, string Name, DateTime DateOfBirth);
