package com.petspa.petbooking.repository;

import com.petspa.petbooking.entity.ForgotPassword;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ForgotPasswordRepository extends JpaRepository<ForgotPassword,Integer> {
}
