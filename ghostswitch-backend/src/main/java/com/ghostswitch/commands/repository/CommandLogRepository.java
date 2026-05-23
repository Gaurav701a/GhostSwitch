package com.ghostswitch.commands.repository;

import com.ghostswitch.commands.model.CommandLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CommandLogRepository extends JpaRepository<CommandLog, Long> {
    Page<CommandLog> findByDeviceIdOrderByCreatedAtDesc(Long deviceId, Pageable pageable);
    Page<CommandLog> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
}
