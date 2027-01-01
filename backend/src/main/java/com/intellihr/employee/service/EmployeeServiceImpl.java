package com.intellihr.employee.service;

import com.intellihr.employee.dto.DepartmentStatisticsResponse;
import com.intellihr.employee.dto.EmployeeProfileUpdateRequest;
import com.intellihr.employee.dto.EmployeeRequest;
import com.intellihr.employee.dto.EmployeeResponse;
import com.intellihr.employee.entity.Employee;
import com.intellihr.auth.entity.User;
import com.intellihr.auth.entity.UserRole;
import com.intellihr.auth.repository.UserRepository;
import com.intellihr.employee.repository.EmployeeRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.HashSet;
import java.util.Set;

import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;

    public EmployeeServiceImpl(
            EmployeeRepository employeeRepository,
            UserRepository userRepository) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
    }

    @Override
    public EmployeeResponse createEmployee(EmployeeRequest request) {

        if (employeeRepository.existsByEmail(request.email())) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Employee email already exists"
            );
        }

        Employee employee = new Employee();
        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setEmail(request.email());
        employee.setDepartment(request.department());
        employee.setDesignation(request.designation());
        employee.setPhoneNumber(request.phoneNumber());
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setJoiningDate(request.joiningDate());
        employee.setAddress(request.address());

        if (request.managerId() != null) {
            employee.setManager(resolveManager(request.managerId(), employee));
        }

        Employee savedEmployee = employeeRepository.save(employee);

        return mapToResponse(savedEmployee);
    }

    @Override
    public List<EmployeeResponse> getAllEmployees(boolean active) {

        return employeeRepository.findByActive(active, Pageable.unpaged())
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<EmployeeResponse> getTeamEmployees(String managerEmail) {

        User managerUser = userRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Manager account not found"
                ));

        if (managerUser.getRole() != UserRole.MANAGER) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Only managers can access team employees"
            );
        }

        Employee manager = employeeRepository.findByEmail(managerEmail)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Manager employee profile not found"
                ));

        return employeeRepository
                .findByManager_IdAndActiveTrueOrderByFirstNameAsc(manager.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public Page<EmployeeResponse> getEmployees(boolean active, Pageable pageable) {

        return employeeRepository.findByActive(active, pageable)
                .map(this::mapToResponse);
    }

    @Override
    public Page<EmployeeResponse> searchEmployees(
            String search,
            String department,
            String designation,
            Boolean active,
            Pageable pageable) {

        return employeeRepository.searchEmployees(
                search,
                department,
                designation,
                active,
                pageable
        ).map(this::mapToResponse);
    }

    @Override
    public List<DepartmentStatisticsResponse> getDepartmentStatistics() {
        return employeeRepository.getDepartmentStatistics();
    }

    @Override
    public EmployeeResponse getEmployeeById(Long id) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee not found with ID: " + id
                ));

        return mapToResponse(employee);
    }

    @Override
    public EmployeeResponse updateEmployee(Long id, EmployeeRequest request) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee not found with ID: " + id
                ));

        employeeRepository.findByEmail(request.email())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Employee email already exists"
                    );
                });

        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setEmail(request.email());
        employee.setDepartment(request.department());
        employee.setDesignation(request.designation());
        employee.setPhoneNumber(request.phoneNumber());
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setJoiningDate(request.joiningDate());
        employee.setAddress(request.address());

        if (request.managerId() != null) {
            employee.setManager(resolveManager(request.managerId(), employee));
        }

        Employee updatedEmployee = employeeRepository.save(employee);

        return mapToResponse(updatedEmployee);
    }

    @Override
    public EmployeeResponse updateEmployeeStatus(Long id, boolean active) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee not found with ID: " + id
                ));

        employee.setActive(active);

        Employee updatedEmployee = employeeRepository.save(employee);

        return mapToResponse(updatedEmployee);
    }

    @Override
    public EmployeeResponse getMyProfile(String email) {

        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee profile not found for the authenticated account"
                ));

        return mapToResponse(employee);
    }

    @Override
    public EmployeeResponse updateMyProfile(
            String email,
            EmployeeProfileUpdateRequest request) {

        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee profile not found for the authenticated account"
                ));

        employee.setFirstName(request.firstName());
        employee.setLastName(request.lastName());
        employee.setPhoneNumber(request.phoneNumber());
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setAddress(request.address());


        Employee updatedEmployee = employeeRepository.save(employee);

        return mapToResponse(updatedEmployee);
    }

    @Override
    public void deleteEmployee(Long id) {

        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Employee not found with ID: " + id
                ));

        employeeRepository.delete(employee);
    }

    private Employee resolveManager(Long managerId, Employee employee) {

        Employee manager = employeeRepository.findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Manager employee profile not found"
                ));

        if (!manager.isActive()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "An inactive employee cannot be assigned as manager"
            );
        }

        User managerUser = userRepository.findByEmail(manager.getEmail())
                .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Manager does not have a linked user account"
                ));

        if (managerUser.getRole() != UserRole.MANAGER) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Selected employee does not have the MANAGER role"
            );
        }

        if (employee.getId() != null
                && employee.getId().equals(manager.getId())) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "An employee cannot be their own manager"
            );
        }

        Set<Long> visited = new HashSet<>();
        Employee current = manager;

        while (current != null) {

            if (!visited.add(current.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Existing circular reporting relationship detected"
                );
            }

            if (employee.getId() != null
                    && employee.getId().equals(current.getId())) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "This assignment would create a reporting cycle"
                );
            }

            current = current.getManager();
        }

        return manager;
    }
    private EmployeeResponse mapToResponse(Employee employee) {

        Employee manager = employee.getManager();

        return new EmployeeResponse(
            employee.getId(),
            employee.getFirstName(),
            employee.getLastName(),
            employee.getEmail(),
            employee.getDepartment(),
            employee.getDesignation(),
            employee.getPhoneNumber(),
            employee.getDateOfBirth(),
            employee.getJoiningDate(),
            employee.getAddress(),
            employee.isActive(),
            manager != null ? manager.getId() : null,
            manager != null
                    ? manager.getFirstName() + " " + manager.getLastName()
                    : null
        );
    }
}


