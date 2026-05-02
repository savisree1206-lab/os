const DiskAlgorithms = {
    fcfs: (head, requests) => {
        let path = [head, ...requests];
        let movement = 0;
        for (let i = 1; i < path.length; i++) {
            movement += Math.abs(path[i] - path[i - 1]);
        }
        return { path, movement };
    },

    sstf: (head, requests) => {
        let path = [head];
        let remaining = [...requests];
        let current = head;
        let movement = 0;

        while (remaining.length > 0) {
            let closestIdx = 0;
            let minDiff = Math.abs(remaining[0] - current);

            for (let i = 1; i < remaining.length; i++) {
                let diff = Math.abs(remaining[i] - current);
                if (diff < minDiff) {
                    minDiff = diff;
                    closestIdx = i;
                }
            }

            movement += minDiff;
            current = remaining[closestIdx];
            path.push(current);
            remaining.splice(closestIdx, 1);
        }
        return { path, movement };
    },

    scan: (head, requests, diskSize, direction) => {
        let path = [head];
        let sorted = [...requests].sort((a, b) => a - b);
        let movement = 0;
        let current = head;

        let left = sorted.filter(r => r < head).sort((a, b) => b - a);
        let right = sorted.filter(r => r >= head);

        if (direction === 'high') {
            right.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            // Go to end of disk if there are items on the left
            if (left.length > 0) {
                movement += Math.abs((diskSize - 1) - current);
                current = diskSize - 1;
                path.push(current);
                left.forEach(r => {
                    movement += Math.abs(r - current);
                    current = r;
                    path.push(r);
                });
            }
        } else {
            left.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            if (right.length > 0) {
                movement += Math.abs(0 - current);
                current = 0;
                path.push(current);
                right.forEach(r => {
                    movement += Math.abs(r - current);
                    current = r;
                    path.push(r);
                });
            }
        }
        return { path, movement };
    },

    cscan: (head, requests, diskSize, direction) => {
        let path = [head];
        let sorted = [...requests].sort((a, b) => a - b);
        let movement = 0;
        let current = head;

        let left = sorted.filter(r => r < head);
        let right = sorted.filter(r => r >= head);

        if (direction === 'high') {
            right.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            if (left.length > 0) {
                movement += Math.abs((diskSize - 1) - current);
                path.push(diskSize - 1);
                path.push(0); // Jump
                current = 0;
                left.forEach(r => {
                    movement += Math.abs(r - current);
                    current = r;
                    path.push(r);
                });
            }
        } else {
            left.sort((a, b) => b - a).forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            if (right.length > 0) {
                movement += Math.abs(0 - current);
                path.push(0);
                path.push(diskSize - 1); // Jump
                current = diskSize - 1;
                right.sort((a, b) => b - a).forEach(r => {
                    movement += Math.abs(r - current);
                    current = r;
                    path.push(r);
                });
            }
        }
        return { path, movement };
    },

    look: (head, requests, direction) => {
        let path = [head];
        let sorted = [...requests].sort((a, b) => a - b);
        let movement = 0;
        let current = head;

        let left = sorted.filter(r => r < head).sort((a, b) => b - a);
        let right = sorted.filter(r => r >= head);

        if (direction === 'high') {
            right.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            left.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
        } else {
            left.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            right.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
        }
        return { path, movement };
    },

    clook: (head, requests, direction) => {
        let path = [head];
        let sorted = [...requests].sort((a, b) => a - b);
        let movement = 0;
        let current = head;

        let left = sorted.filter(r => r < head);
        let right = sorted.filter(r => r >= head);

        if (direction === 'high') {
            right.forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            if (left.length > 0) {
                // In C-LOOK, we doesn't go to head, we just jump to the other end of requests
                current = left[0];
                path.push(current);
                left.forEach((r, idx) => {
                    if (idx === 0) return;
                    movement += Math.abs(r - current);
                    current = r;
                    path.push(r);
                });
            }
        } else {
            left.sort((a,b) => b-a).forEach(r => {
                movement += Math.abs(r - current);
                current = r;
                path.push(r);
            });
            if (right.length > 0) {
                right.sort((a,b) => b-a);
                current = right[0];
                path.push(current);
                right.forEach((r, idx) => {
                    if (idx === 0) return;
                    movement += Math.abs(r - current);
                    current = r;
                    path.push(r);
                });
            }
        }
        return { path, movement };
    }
};
