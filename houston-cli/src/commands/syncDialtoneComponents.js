import { execSync } from 'child_process';

export function syncDialtoneComponents() {
    try {
        console.log('🔄 Syncing Dialtone components...');
        execSync('node scripts/syncDialtoneComponents.js', { stdio: 'inherit' });
    } catch (error) {
        console.error('❌ Failed to sync Dialtone components:', error);
    }
}