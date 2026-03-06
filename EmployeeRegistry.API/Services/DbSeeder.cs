using EmployeeRegistry.API.Data;
using EmployeeRegistry.API.Models;

namespace EmployeeRegistry.API.Services;

public static class DbSeeder
{
    public static void Seed(AppDbContext context)
    {
        if (context.Employees.Any()) return;

        var employees = new List<Employee>
        {
            new()
            {
                Name = "Hasan Ahmed",
                NID = "1234567890",
                Phone = "+8801711000001",
                Department = "Engineering",
                BasicSalary = 55000,
                Spouse = new Spouse { Name = "Fatema Begum", NID = "1234567891" },
                Children = new List<Child>
                {
                    new() { Name = "Rifat Ahmed", DateOfBirth = new DateTime(2015, 3, 10) },
                    new() { Name = "Nadia Ahmed", DateOfBirth = new DateTime(2018, 7, 22) }
                }
            },
            new()
            {
                Name = "Moushumi Akter",
                NID = "2345678901",
                Phone = "01812000002",
                Department = "Human Resources",
                BasicSalary = 48000,
                Spouse = new Spouse { Name = "Kamal Hossain", NID = "2345678902" },
                Children = new List<Child>
                {
                    new() { Name = "Saif Hossain", DateOfBirth = new DateTime(2016, 1, 15) }
                }
            },
            new()
            {
                Name = "Tanvir Rahman",
                NID = "34567890123456789",
                Phone = "+8801913000003",
                Department = "Finance",
                BasicSalary = 62000,
                Spouse = new Spouse { Name = "Rubina Khatun", NID = "34567890123456780" },
                Children = new List<Child>
                {
                    new() { Name = "Amino Rahman", DateOfBirth = new DateTime(2012, 11, 5) },
                    new() { Name = "Samin Rahman", DateOfBirth = new DateTime(2017, 4, 18) }
                }
            },
            new()
            {
                Name = "Rashida Sultana",
                NID = "4567890123",
                Phone = "01614000004",
                Department = "Marketing",
                BasicSalary = 45000
            },
            new()
            {
                Name = "Imran Khan",
                NID = "5678901234",
                Phone = "+8801515000005",
                Department = "Engineering",
                BasicSalary = 70000,
                Spouse = new Spouse { Name = "Sabrina Islam", NID = "5678901235" },
                Children = new List<Child>
                {
                    new() { Name = "Zarif Khan", DateOfBirth = new DateTime(2019, 9, 30) }
                }
            },
            new()
            {
                Name = "Nusrat Jahan",
                NID = "67890123456789012",
                Phone = "01316000006",
                Department = "Administration",
                BasicSalary = 42000,
                Children = new List<Child>
                {
                    new() { Name = "Abir Hossain", DateOfBirth = new DateTime(2014, 6, 12) }
                }
            },
            new()
            {
                Name = "Rafiq Uddin",
                NID = "7890123456",
                Phone = "+8801717000007",
                Department = "Finance",
                BasicSalary = 58000,
                Spouse = new Spouse { Name = "Sharmin Akter", NID = "7890123457" }
            },
            new()
            {
                Name = "Taslima Nasreen",
                NID = "8901234567",
                Phone = "01818000008",
                Department = "Engineering",
                BasicSalary = 65000,
                Spouse = new Spouse { Name = "Jahangir Alam", NID = "8901234568" },
                Children = new List<Child>
                {
                    new() { Name = "Faisal Alam", DateOfBirth = new DateTime(2010, 2, 28) },
                    new() { Name = "Maliha Alam", DateOfBirth = new DateTime(2013, 8, 14) },
                    new() { Name = "Tasnim Alam", DateOfBirth = new DateTime(2020, 12, 1) }
                }
            },
            new()
            {
                Name = "Shafiqul Islam",
                NID = "9012345678",
                Phone = "+8801919000009",
                Department = "Marketing",
                BasicSalary = 50000,
                Spouse = new Spouse { Name = "Roksana Begum", NID = "9012345679" },
                Children = new List<Child>
                {
                    new() { Name = "Rahul Islam", DateOfBirth = new DateTime(2017, 5, 20) }
                }
            },
            new()
            {
                Name = "Mithila Rahman",
                NID = "0123456789",
                Phone = "01520000010",
                Department = "Human Resources",
                BasicSalary = 47000,
                Spouse = new Spouse { Name = "Arif Hasan", NID = "0123456780" },
                Children = new List<Child>
                {
                    new() { Name = "Nabil Hasan", DateOfBirth = new DateTime(2016, 10, 3) },
                    new() { Name = "Naima Hasan", DateOfBirth = new DateTime(2019, 3, 25) }
                }
            }
        };

        context.Employees.AddRange(employees);
        context.SaveChanges();
    }
}
