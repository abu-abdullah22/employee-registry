using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using EmployeeRegistry.API.Data;
using EmployeeRegistry.API.DTOs;
using EmployeeRegistry.API.Models;
using EmployeeRegistry.API.Services;

namespace EmployeeRegistry.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _db;

    public EmployeesController(AppDbContext db) => _db = db;

    // GET: api/employees?search=xyz
    [HttpGet]
    public async Task<ActionResult<List<EmployeeListDto>>> GetAll([FromQuery] string? search)
    {
        var query = _db.Employees
            .Include(e => e.Spouse)
            .Include(e => e.Children)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(e =>
                e.Name.ToLower().Contains(s) ||
                e.NID.ToLower().Contains(s) ||
                e.Department.ToLower().Contains(s));
        }

        var employees = await query.OrderBy(e => e.Name).ToListAsync();

        var result = employees.Select(e => new EmployeeListDto(
            e.Id, e.Name, e.NID, e.Phone, e.Department, e.BasicSalary,
            e.Spouse != null, e.Children.Count
        )).ToList();

        return Ok(result);
    }

    // GET: api/employees/5
    [HttpGet("{id}")]
    public async Task<ActionResult<EmployeeDetailDto>> GetById(int id)
    {
        var e = await _db.Employees
            .Include(x => x.Spouse)
            .Include(x => x.Children)
            .FirstOrDefaultAsync(x => x.Id == id);

        if (e == null) return NotFound();

        return Ok(new EmployeeDetailDto(
            e.Id, e.Name, e.NID, e.Phone, e.Department, e.BasicSalary,
            e.Spouse != null ? new SpouseDto(e.Spouse.Id, e.Spouse.Name, e.Spouse.NID) : null,
            e.Children.Select(c => new ChildDto(c.Id, c.Name, c.DateOfBirth)).ToList()
        ));
    }

    // POST: api/employees
    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<EmployeeDetailDto>> Create([FromBody] CreateEmployeeDto dto)
    {
        // Check NID uniqueness
        if (await _db.Employees.AnyAsync(e => e.NID == dto.NID))
            return Conflict(new { error = $"An employee with NID '{dto.NID}' already exists." });

        if (dto.Spouse != null && await _db.Spouses.AnyAsync(s => s.NID == dto.Spouse.NID))
            return Conflict(new { error = $"A spouse with NID '{dto.Spouse.NID}' already exists." });

        var employee = new Employee
        {
            Name = dto.Name,
            NID = dto.NID,
            Phone = dto.Phone,
            Department = dto.Department,
            BasicSalary = dto.BasicSalary,
        };

        if (dto.Spouse != null)
        {
            employee.Spouse = new Spouse { Name = dto.Spouse.Name, NID = dto.Spouse.NID };
        }

        if (dto.Children != null)
        {
            employee.Children = dto.Children
                .Select(c => new Child { Name = c.Name, DateOfBirth = c.DateOfBirth })
                .ToList();
        }

        _db.Employees.Add(employee);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), new { id = employee.Id }, null);
    }

    // PUT: api/employees/5
    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeDto dto)
    {
        var employee = await _db.Employees
            .Include(e => e.Spouse)
            .Include(e => e.Children)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (employee == null) return NotFound();

        // Check NID uniqueness (excluding self)
        if (await _db.Employees.AnyAsync(e => e.NID == dto.NID && e.Id != id))
            return Conflict(new { error = $"An employee with NID '{dto.NID}' already exists." });

        employee.Name = dto.Name;
        employee.NID = dto.NID;
        employee.Phone = dto.Phone;
        employee.Department = dto.Department;
        employee.BasicSalary = dto.BasicSalary;

        // Update Spouse
        if (dto.Spouse != null)
        {
            if (employee.Spouse != null)
            {
                employee.Spouse.Name = dto.Spouse.Name;
                employee.Spouse.NID = dto.Spouse.NID;
            }
            else
            {
                employee.Spouse = new Spouse { Name = dto.Spouse.Name, NID = dto.Spouse.NID };
            }
        }
        else if (employee.Spouse != null)
        {
            _db.Spouses.Remove(employee.Spouse);
            employee.Spouse = null;
        }

        // Update Children: remove old, add new
        _db.Children.RemoveRange(employee.Children);
        employee.Children.Clear();

        if (dto.Children != null)
        {
            foreach (var c in dto.Children)
            {
                employee.Children.Add(new Child { Name = c.Name, DateOfBirth = c.DateOfBirth });
            }
        }

        await _db.SaveChangesAsync();
        return NoContent();
    }

    // DELETE: api/employees/5
    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var employee = await _db.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        _db.Employees.Remove(employee);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    // GET: api/employees/export-list?search=xyz
    [HttpGet("export-list")]
    public async Task<IActionResult> ExportList([FromQuery] string? search)
    {
        var query = _db.Employees.AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(e =>
                e.Name.ToLower().Contains(s) ||
                e.NID.ToLower().Contains(s) ||
                e.Department.ToLower().Contains(s));
        }

        var employees = await query.OrderBy(e => e.Name).ToListAsync();
        var pdf = PdfService.GenerateEmployeeListPdf(employees, search);
        return File(pdf, "application/pdf", "EmployeeList.pdf");
    }

    // GET: api/employees/5/export-cv
    [HttpGet("{id}/export-cv")]
    public async Task<IActionResult> ExportCv(int id)
    {
        var employee = await _db.Employees
            .Include(e => e.Spouse)
            .Include(e => e.Children)
            .FirstOrDefaultAsync(e => e.Id == id);

        if (employee == null) return NotFound();

        var pdf = PdfService.GenerateEmployeeCvPdf(employee);
        return File(pdf, "application/pdf", $"CV_{employee.Name.Replace(" ", "_")}.pdf");
    }

    // GET: api/employees/auth-check
    [HttpGet("auth-check")]
    [AllowAnonymous]
    public IActionResult AuthCheck()
    {
        if (User.Identity?.IsAuthenticated == true)
        {
            return Ok(new
            {
                authenticated = true,
                username = User.Identity.Name,
                role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value
            });
        }
        return Ok(new { authenticated = false });
    }
}
