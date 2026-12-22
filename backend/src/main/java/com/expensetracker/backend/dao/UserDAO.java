package com.expensetracker.backend.dao;

import com.expensetracker.backend.model.User;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.time.LocalDateTime;

@Repository
public class UserDAO {

    private final JdbcTemplate jdbcTemplate;

    public UserDAO(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private final RowMapper<User> userRowMapper = (rs, rowNum) -> {
        User user = new User();
        user.setUserId(rs.getInt("user_id"));
        user.setUsername(rs.getString("username"));
        user.setEmail(rs.getString("email"));
        user.setPasswordHash(rs.getString("password_hash"));
        return user;
    };

    // 1. Register a new user
    public int registerUser(User user) {
        String sql = "INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)";
        return jdbcTemplate.update(
                sql,
                user.getUsername(),
                user.getEmail(),
                user.getPasswordHash()
        );
    }

    // 2. Find a user by email for login
    public User findByEmail(String email) {
        String sql = "SELECT * FROM users WHERE email = ?";
        try {
            return jdbcTemplate.queryForObject(sql, userRowMapper, email);
        } catch (EmptyResultDataAccessException e) {
            return null;
        }
    }

    // 3. Save a temporary password reset token and expiration timestamp
    public void saveResetToken(String email, String token, LocalDateTime expiry) {
        String sql = "UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE email = ?";
        jdbcTemplate.update(sql, token, Timestamp.valueOf(expiry), email);
    }

    // 4. Verify reset token is valid & unexpired, update password, and clear the token
    public boolean resetPasswordWithToken(String token, String newHashedPassword) {
        String sql = "UPDATE users " +
                     "SET password_hash = ?, reset_token = NULL, reset_token_expiry = NULL " +
                     "WHERE reset_token = ? AND reset_token_expiry > CURRENT_TIMESTAMP";
        int rowsUpdated = jdbcTemplate.update(sql, newHashedPassword, token);
        return rowsUpdated > 0;
    }
}