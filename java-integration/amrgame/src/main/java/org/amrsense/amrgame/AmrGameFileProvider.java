package org.amrsense.amrgame;

import androidx.core.content.FileProvider;

/**
 * The game's own FileProvider (for sharing the result card image). A separate class name,
 * so it never clashes in the manifest merger with FileProviders the host app already has.
 */
public class AmrGameFileProvider extends FileProvider {
    public AmrGameFileProvider() {
        super(R.xml.amr_game_paths);
    }
}
